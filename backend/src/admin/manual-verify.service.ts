// ============================================================
// Yene Verify — Admin Manual Verification
//
// A reference an admin types (or pastes from a reported receipt)
// runs through the SAME bank-adapter pipeline the mobile app uses —
// OCR is bypassed because the admin supplies the reference, but
// detection is not guessing, the classifier, the confusable-character
// re-check and the adapter timeout/retry policy all apply.
//
// A linked verification is only evidence, never a verdict: its OCR
// text and receipt image are returned for the operator to compare,
// and its merchant account settings supply the CBE last-8 digits.
// Nothing here writes a verdict; reviewing the linked verification
// stays on POST /admin/verifications/:id/review.
// ============================================================

import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { BankCode } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AdapterRegistry } from '../verification/adapters/adapter.registry';
import type { VerifyInput, VerifyResult } from '../verification/adapters/adapter.interface';
import { normalizeReference, REFERENCE_PATTERNS } from '../verification/regex/reference-patterns';
import { recoverWithReferenceVariants } from '../verification/verifications/reference-variants';
import { buildSupplementaryData } from '../merchants/verification-accounts';
import { ERROR_CODES } from '../common/constants/error-codes';

/** Minimum shape accepted from the console before a bank call is made. */
const REFERENCE_INPUT_RE = /^[A-Za-z0-9\s._-]{4,40}$/;

export interface ManualVerifyInput {
  /** Reference exactly as the admin typed it. */
  reference: string;
  bankCode: BankCode;
  /** Linked verification supplying receipt image, OCR text and accounts. */
  verificationId?: string;
  /** Admin-supplied account digits (CBE last 8, Abyssinia last 5, Awash account). */
  accountSuffix?: string;
  actorUserId: string;
  ip?: string;
  userAgent?: string;
}

export interface ManualVerifyResult {
  verdict: 'VERIFIED' | 'FAKE' | 'ERROR';
  bankCode: BankCode;
  /** Reference as typed. */
  reference: string;
  /** Upper-case, separator-stripped form sent to the bank. */
  referenceNormalized: string;
  /** Spelling the bank confirmed (equals referenceNormalized unless a variant matched). */
  matchedReference: string;
  variantUsed: boolean;
  triedVariants: string[];
  /** True when the typed reference does not match this bank's known shape. */
  shapeWarning: string | null;
  amountMinor: string | null;
  currency: string | null;
  senderName: string | null;
  receiverName: string | null;
  paidAt: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  retryable: boolean;
  attempts: number | null;
  durationMs: number;
  adapterMetadata: Record<string, unknown> | null;
  verificationId: string | null;
  verificationStatus: string | null;
  merchant: { id: string; businessName: string } | null;
  receipt: {
    id: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
  } | null;
  ocrText: string | null;
  clientOcrText: string | null;
}

@Injectable()
export class ManualVerifyService {
  private readonly logger = new Logger(ManualVerifyService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: AdapterRegistry,
    private readonly audit: AuditService,
  ) {}

  async verify(input: ManualVerifyInput): Promise<ManualVerifyResult> {
    const typed = String(input.reference ?? '').trim();
    if (!REFERENCE_INPUT_RE.test(typed)) {
      throw new BadRequestException(
        'Reference must be 4–40 letters, digits, spaces, dots, dashes or underscores.',
      );
    }

    const referenceNormalized = normalizeReference(typed);
    if (referenceNormalized.length < 4) {
      throw new BadRequestException('Reference is too short to look up.');
    }

    let adapter;
    try {
      adapter = this.registry.get(input.bankCode);
    } catch {
      throw new NotFoundException(`No receipt adapter is registered for ${input.bankCode}.`);
    }

    const linked = await this.findLinkedVerification(input.verificationId, referenceNormalized);

    const supplementary: Record<string, string> = {
      ...buildSupplementaryData(input.bankCode, linked?.merchant.verificationAccounts),
    };
    const suffix = input.accountSuffix?.trim();
    if (suffix) {
      if (input.bankCode === 'CBE') supplementary.last8 = suffix;
      else if (input.bankCode === 'ABYSSINIA') supplementary.accountSuffix = suffix;
      else if (input.bankCode === 'AWASH') supplementary.accountNumber = suffix;
      else supplementary.accountSuffix = suffix;
    }

    const requestId = `admin-manual-${referenceNormalized}`;
    const verifyInput: VerifyInput = {
      reference: typed,
      referenceNormalized,
      supplementary,
      rawOcrText: linked?.ocrRawText ?? linked?.clientOcrText ?? '',
      merchantId: linked?.merchantId ?? 'admin-manual',
      requestId,
    };

    const startedAt = Date.now();
    let result: VerifyResult;
    try {
      result = await adapter.verify(verifyInput);
    } catch (err) {
      result = {
        status: 'ERROR',
        errorCode: ERROR_CODES.BANK_ADAPTER_ERROR,
        errorMessage: 'The bank adapter failed unexpectedly.',
        retryable: true,
        metadata: { reason: err instanceof Error ? err.message : 'unknown' },
      };
    }

    // Same 0↔O / 1↔I / 5↔S / 2↔Z recovery as the merchant pipeline.
    const recovery = await recoverWithReferenceVariants({
      adapter,
      input: verifyInput,
      result,
    });
    result = recovery.result;
    const durationMs = Date.now() - startedAt;

    const matchedReference = recovery.matchedVariant ?? referenceNormalized;
    const shape = REFERENCE_PATTERNS[input.bankCode];
    const shapeWarning =
      shape && !shape.test(referenceNormalized)
        ? `Does not match the ${input.bankCode} reference shape (${shape.source}).`
        : null;

    if (recovery.matchedVariant) {
      this.logger.log(
        `Manual verification ${input.bankCode} matched a reference variant after ${recovery.triedVariants.length} attempt(s) (admin ${input.actorUserId})`,
      );
    }

    this.audit.log({
      actorType: 'ADMIN',
      actorUserId: input.actorUserId,
      action: 'verification.manual.check',
      targetType: 'verification',
      targetId: linked?.id ?? input.bankCode,
      requestId,
      ip: input.ip,
      userAgent: input.userAgent,
      metadata: {
        bankCode: input.bankCode,
        reference: matchedReference,
        verdict: result.status,
        variantUsed: recovery.matchedVariant !== null,
        variantsTried: recovery.triedVariants.length,
        linkedVerificationId: linked?.id ?? null,
      },
    });

    return this.toResult({
      result,
      bankCode: input.bankCode,
      reference: typed,
      referenceNormalized,
      matchedReference,
      matchedVariant: recovery.matchedVariant,
      triedVariants: recovery.triedVariants,
      shapeWarning,
      durationMs,
      linked,
    });
  }

  /**
   * The verification an admin is looking at: an explicit id wins,
   * otherwise the newest verification that used this reference.
   */
  private async findLinkedVerification(
    verificationId: string | undefined,
    referenceNormalized: string,
  ) {
    const select = {
      id: true,
      status: true,
      merchantId: true,
      ocrRawText: true,
      clientOcrText: true,
      merchant: {
        select: { id: true, businessName: true, verificationAccounts: true },
      },
      receipt: {
        select: { id: true, mimeType: true, sizeBytes: true, createdAt: true, deletedAt: true },
      },
    } as const;

    if (verificationId) {
      const row = await this.prisma.verification.findUnique({
        where: { id: verificationId },
        select,
      });
      if (!row) throw new NotFoundException('Verification not found.');
      return row;
    }

    return this.prisma.verification.findFirst({
      where: { referenceNormalized },
      orderBy: { createdAt: 'desc' },
      select,
    });
  }

  private toResult(input: {
    result: VerifyResult;
    bankCode: BankCode;
    reference: string;
    referenceNormalized: string;
    matchedReference: string;
    matchedVariant: string | null;
    triedVariants: string[];
    shapeWarning: string | null;
    durationMs: number;
    linked: Awaited<ReturnType<ManualVerifyService['findLinkedVerification']>>;
  }): ManualVerifyResult {
    const { result, linked } = input;
    const success = result.status === 'VERIFIED' ? result : null;
    const failure = result.status === 'VERIFIED' ? null : result;
    const metadata = (result as { metadata?: Record<string, unknown> }).metadata ?? null;
    const attempts =
      metadata && typeof metadata.attempts === 'number' ? (metadata.attempts as number) : null;
    const receipt = linked?.receipt && !linked.receipt.deletedAt ? linked.receipt : null;

    return {
      verdict: result.status,
      bankCode: input.bankCode,
      reference: input.reference,
      referenceNormalized: input.referenceNormalized,
      matchedReference: input.matchedReference,
      variantUsed: input.matchedVariant !== null,
      triedVariants: input.triedVariants,
      shapeWarning: input.shapeWarning,
      amountMinor: success ? success.amountMinor.toString() : null,
      currency: success ? success.currency : null,
      senderName: success ? success.senderName : null,
      receiverName: success ? success.receiverName : null,
      paidAt: success ? success.paidAt.toISOString() : null,
      errorCode: failure ? failure.errorCode : null,
      errorMessage: failure ? failure.errorMessage : null,
      retryable: failure ? failure.retryable : false,
      attempts,
      durationMs: input.durationMs,
      adapterMetadata: metadata,
      verificationId: linked?.id ?? null,
      verificationStatus: linked?.status ?? null,
      merchant: linked?.merchant ? { id: linked.merchant.id, businessName: linked.merchant.businessName } : null,
      receipt: receipt
        ? {
            id: receipt.id,
            mimeType: receipt.mimeType,
            sizeBytes: receipt.sizeBytes,
            createdAt: receipt.createdAt.toISOString(),
          }
        : null,
      ocrText: linked?.ocrRawText ?? null,
      clientOcrText: linked?.clientOcrText ?? null,
    };
  }
}
