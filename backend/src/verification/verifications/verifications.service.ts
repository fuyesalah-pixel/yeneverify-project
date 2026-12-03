// ============================================================
// Yene Verify — Verifications Service (13E.1)
//
// The heart of the pipeline. process() turns "receipt + adapter"
// into a persisted verification verdict:
//
//   load row → OCR (cached on retry) → detect bank → extract
//   reference → adapter.verify → resolveVerdict → duplicates →
//   persist + project transaction (atomic) → audit → return.
//
// Deliberately NOT in this file (13E.2/13E.3): BullMQ queue, HTTP
// endpoints, FCM push sent.
// ============================================================

import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { BankCode } from '@prisma/client';
import { normalizeReference } from '../regex/reference-patterns';
import type { VerifyInput, BankAdapter } from '../adapters/adapter.interface';
import { AdapterRegistry } from '../adapters/adapter.registry';
import { resolveQrHints } from '../qr/qr-hints';
import { OcrService } from '../../ocr/ocr.service';
import { usableClientOcr } from '../../ocr/client-ocr';
import { StorageService } from '../../storage/storage.service';
import { AuditService } from '../../audit/audit.service';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ForbiddenError,
  ReceiptNotFoundError,
  VerificationNotFoundError,
  VerificationNotReviewableError,
  VerificationNotRetryableError,
  VerificationReceiptMissingError,
} from '../../common/errors/domain-errors';
import type { AuthUser } from '../../common/types/auth-user.type';
import { VerificationQueueService } from '../queue/verification-queue.service';
import { ReceiptsRepository } from '../../receipts/receipts.repository';
import { CreditsService } from '../../credits/credits.service';
import { NotificationsService } from '../../notifications/notifications.service';
import {
  CreditsExhaustedError,
  CreditsSubscriptionExpiredError,
} from '../../credits/credit-errors';
import { DuplicateDetector } from './duplicate-detector';
import { recoverWithReferenceVariants } from './reference-variants';
import { TransactionProjector } from './transaction-projector';
import { resolveVerdict } from './verdict-resolver';
import { buildSupplementaryData } from '../../merchants/verification-accounts';
import { VerificationsRepository } from './verifications.repository';
import type {
  DetectionStageResult,
  ProcessInput,
  VerificationResult,
  VerdictOutcome,
} from './verifications.types';
import type {
  CreateVerificationDto,
  RequestReviewDto,
  VerificationDetailDto,
  VerificationListResponseDto,
  VerifyTextDto,
} from './dto';
import type { VerificationSubmittedResponseDto } from './dto/verification-response.dto';
import { detailFromRow, duplicateReferenceFromMetadata, listFromRows } from './response-mapper';

/**
 * The DB's BankCode enum tracks the seven real banks only; TEST_BANK
 * exists purely as a registry key for pipeline tests (see
 * adapters/adapter.interface.ts) and must never reach an enum column —
 * persist such outcomes with bankCode=null, keeping the raw code in the
 * audit log and adapter metadata.
 */
const DB_BANK_CODES: ReadonlySet<string> = new Set(Object.values(BankCode) as string[]);

function normalizeBankCodeForDb(bankCode: string | null | undefined): string | null {
  return bankCode && DB_BANK_CODES.has(bankCode) ? bankCode : null;
}

@Injectable()
export class VerificationsService {
  private readonly logger = new Logger(VerificationsService.name);
  constructor(
    private readonly repo: VerificationsRepository,
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly ocr: OcrService,
    private readonly registry: AdapterRegistry,
    private readonly duplicates: DuplicateDetector,
    private readonly projector: TransactionProjector,
    private readonly audit: AuditService,
    private readonly queue: VerificationQueueService,
    private readonly receiptsRepo: ReceiptsRepository,
    private readonly credits: CreditsService,
    private readonly notifications: NotificationsService,
  ) {}

  /**
   * Process one verification to its terminal verdict. Idempotent:
   * reprocessing a non-PENDING verification replays the stored
   * result without touching OCR, adapters, or DB writes.
   */
  async process(input: ProcessInput): Promise<VerificationResult> {
    const startedAt = Date.now();
    const loaded = await this.repo.loadForProcessing(input.verificationId);

    if (!loaded) {
      throw new VerificationNotFoundError(input.verificationId);
    }
    if (loaded.kind === 'alreadyFinalized') {
      this.logger.log(
        `Verification ${input.verificationId} already finalized (${loaded.verification.status}) — idempotent replay`,
      );
      return this.repo.toExistingResult(loaded.verification);
    }

    const { verification } = loaded;
    // Text-only rows deliberately have no receipt. Image-backed rows keep
    // the existing invariant so a missing/deleted object still fails loudly.
    if (
      verification.inputKind !== 'TEXT_ONLY' &&
      (!verification.receipt || verification.receipt.deletedAt)
    ) {
      throw new VerificationReceiptMissingError(
        verification.id,
        verification.receipt?.id ?? 'none',
      );
    }

    const requestId = input.requestId ?? input.verificationId;

    // ── Stage 0: QR hints (v1.8.4) ──
    // A scanned payload is a HINT, never a verdict: the adapter still
    // performs the lookup. When it names a registered bank AND a
    // reference-shaped value, OCR is skipped entirely.
    const qr = verification.qrContent
      ? resolveQrHints(verification.qrContent, verification.qrType)
      : null;

    // ── Stage 1: OCR (cached from a prior partial run when present) ──
    let ocrText = verification.ocrRawText;
    let ocrSource: 'cached' | 'client' | 'server' | null = ocrText ? 'cached' : null;
    const state: DetectionStageResult = {
      ocrConfidence: verification.ocrConfidence?.toNumber() ?? null,
      bankCode: null,
      referenceNormalized: null,
    };

    let adapter: BankAdapter | null = null;
    let detectionConfidence: number | null = null;

    if (qr?.reference && qr.bankCode) {
      try {
        adapter = this.registry.get(qr.bankCode);
        detectionConfidence = 1;
        this.logger.log(
          `Verification ${verification.id} QR hint type=${qr.contentType} bank=${qr.bankCode} — OCR skipped (request ${requestId})`,
        );
      } catch {
        // No adapter ships for that bank yet: fall back to OCR routing.
        adapter = null;
      }
    }

    if (!ocrText && !adapter) {
      // On-device OCR (ML Kit) is preferred when it clears the
      // confidence floor: it already ran on the phone, so skipping the
      // server provider removes the 14–48 s Tesseract wait.
      const clientOcr = usableClientOcr(
        verification.clientOcrText,
        verification.clientOcrConfidence?.toNumber(),
      );

      if (clientOcr) {
        ocrText = clientOcr.text;
        state.ocrConfidence = clientOcr.confidence;
        ocrSource = 'client';
        // Canonicalize immediately so a retry never re-runs anything.
        await this.repo.persistOcr(verification.id, clientOcr.text, clientOcr.confidence);
      } else if (verification.receipt) {
        try {
          const bytes = await this.storage.getObject(verification.receipt.storageKey);
          const ocr = await this.ocr.recognize(bytes, verification.receipt.mimeType);
          ocrText = ocr.text;
          ocrSource = 'server';
          state.ocrConfidence = ocr.confidence;
          if (!ocrText) {
            throw new Error('empty result');
          }
          // Persist early so a later retry never re-runs OCR.
          await this.repo.persistOcr(verification.id, ocrText, ocr.confidence);
        } catch (err) {
          return this.finalize(input, startedAt, {
            status: 'ERROR',
            errorCode: 'VERIFICATION_OCR_FAILED',
            errorMessage: 'Could not extract text from the receipt image.',
            metadata: { stage: 'ocr', reason: err instanceof Error ? err.message : 'unknown' },
          });
        }
      } else {
        // Text-only submissions have no image to re-read. A hint below the
        // confidence floor is not enough to route to a bank adapter.
        return this.finalize(input, startedAt, {
          status: 'ERROR',
          errorCode: 'VERIFICATION_OCR_FAILED',
          errorMessage: 'Text-only submission did not contain usable OCR text.',
          metadata: { stage: 'ocr', reason: 'no usable client OCR and no receipt image' },
        });
      }
    }

    // ── Stage 2: bank detection (QR first, then OCR text) ──
    if (!adapter) {
      let detection = this.registry.detectBest(ocrText ?? '');

      // On-device OCR is fast, but it can miss the bank's field
      // signature (a logo-only header, a jumbled column layout).
      // Before failing the verification, re-read the image with the
      // server provider and retry detection once.
      if (!detection && ocrSource === 'client' && verification.receipt) {
        try {
          const bytes = await this.storage.getObject(verification.receipt.storageKey);
          const ocr = await this.ocr.recognize(bytes, verification.receipt.mimeType);
          if (ocr.text && ocr.text !== ocrText) {
            ocrText = ocr.text;
            ocrSource = 'server';
            state.ocrConfidence = ocr.confidence;
            await this.repo.persistOcr(verification.id, ocr.text, ocr.confidence);
            detection = this.registry.detectBest(ocr.text);
            this.logger.log(
              `Verification ${verification.id} client OCR missed the bank — server OCR retry ${detection ? `→ ${detection.adapter.bankCode}` : 'also failed'} (request ${requestId})`,
            );
          }
        } catch {
          // Keep the original OCR text; the detect error below is final.
        }
      }

      if (!detection) {
        return this.finalize(input, startedAt, {
          status: 'ERROR',
          errorCode: 'VERIFICATION_BANK_NOT_DETECTED',
          errorMessage: 'Could not identify the bank from the receipt.',
          metadata: {
            stage: 'detect',
            ocrSource,
            ocrTextLength: ocrText?.length ?? 0,
          },
        });
      }
      adapter = detection.adapter;
      detectionConfidence = detection.confidence;
    }
    state.bankCode = adapter.bankCode as DetectionStageResult['bankCode'];

    // ── Stage 3: reference extraction (QR wins when present) ──
    const reference = qr?.reference ?? adapter.extractReference(ocrText ?? '');
    if (!reference) {
      return this.finalize(input, startedAt, {
        status: 'ERROR',
        bankCode: adapter.bankCode as never,
        errorCode: 'BANK_REFERENCE_NOT_FOUND',
        errorMessage: 'No transaction reference could be extracted from this receipt.',
        metadata: { stage: 'extract', detectionConfidence },
      });
    }
    const referenceNormalized = normalizeReference(reference);
    state.referenceNormalized = referenceNormalized;

    // ── Stage 4: adapter call (supplementary = OCR guesses + merchant config) ──
    const merchant = await this.prisma.merchant.findUnique({
      where: { id: input.merchantId },
      select: { verificationAccounts: true },
    });
    const ocrSupplementary = adapter.extractSupplementary?.(ocrText ?? '') ?? {};
    const configuredSupplementary = buildSupplementaryData(
      adapter.bankCode,
      merchant?.verificationAccounts,
    );
    const adapterInput: VerifyInput = {
      reference,
      referenceNormalized,
      // Merchant-configured accounts win over OCR-derived guesses;
      // the QR receipt URL is adapter-routing data, never a guess.
      supplementary: {
        ...ocrSupplementary,
        ...configuredSupplementary,
        ...(qr?.url ? { qrUrl: qr.url } : {}),
      },
      rawOcrText: ocrText ?? '',
      merchantId: input.merchantId,
      requestId,
    };

    this.logger.log(
      `Verification ${verification.id} → ${adapter.bankCode} ref=${referenceNormalized} (request ${requestId})`,
    );

    let adapterResult;
    try {
      adapterResult = await adapter.verify(adapterInput);
    } catch (err) {
      adapterResult = {
        status: 'ERROR' as const,
        errorCode: 'BANK_ADAPTER_ERROR',
        errorMessage: 'The bank adapter failed unexpectedly.',
        retryable: true,
        metadata: { stage: 'adapter', reason: err instanceof Error ? err.message : 'unknown' },
      };
    }

    // ── Stage 4b: confusable-character recovery (0↔O, 1↔I, 5↔S, 2↔Z) ──
    // OCR misreads one character and the bank answers "not found" for a
    // receipt that exists. Before that FAKE becomes final, re-ask the bank
    // with the plausible spellings; only the bank's VERIFIED answer wins.
    let effectiveReference = referenceNormalized;
    const variantRecovery = await recoverWithReferenceVariants({
      adapter,
      input: adapterInput,
      result: adapterResult,
    });
    if (variantRecovery.matchedVariant) {
      adapterResult = variantRecovery.result;
      effectiveReference = variantRecovery.matchedVariant;
      state.referenceNormalized = effectiveReference;
      this.logger.log(
        `Verification ${verification.id} reference variant matched bank=${adapter.bankCode} after ${variantRecovery.triedVariants.length} attempt(s) (request ${requestId})`,
      );
    } else if (variantRecovery.triedVariants.length > 0) {
      adapterResult = variantRecovery.result;
    }

    // ── Stage 5: duplicate resolution (VERIFIED, real banks only) ──
    // duplicate_fingerprints.bankCode is a NOT NULL DB enum: TEST_BANK
    // outcomes (test stubs) can never be recorded, checked for, or hit-
    // escalated — skipping consistently keeps VERIFIED as their verdict.
    let duplicate = null;
    let blockedFingerprint: string | null = null;
    if (adapterResult.status === 'VERIFIED' && DB_BANK_CODES.has(adapter.bankCode)) {
      // The bank-confirmed spelling keys the fingerprint: a variant match is
      // the same receipt as any later scan that reads it correctly.
      const fingerprint = this.duplicates.computeFingerprint(
        adapter.bankCode as never,
        effectiveReference,
      );
      const existing = await this.duplicates.check(fingerprint);
      if (existing?.blockedAt) {
        // Admin blocklist: skip hit escalation and fail the receipt outright.
        blockedFingerprint = fingerprint;
      } else if (existing) {
        // Escalate the counter for the admin dashboard before finalizing.
        await this.duplicates.incrementHits(fingerprint);
        duplicate = existing;
      } else {
        await this.duplicates.record(fingerprint, {
          firstVerificationId: verification.id,
          firstMerchantId: input.merchantId,
          bankCode: adapter.bankCode as never,
          bankReference: effectiveReference,
        });
      }
    }

    const outcome: VerdictOutcome = blockedFingerprint
      ? {
          status: 'FAKE',
          bankCode: adapter.bankCode as never,
          errorCode: 'VERIFICATION_FINGERPRINT_BLOCKED',
          errorMessage: 'This receipt has been blocked by an administrator.',
          metadata: { blockedFingerprint: true, fingerprint: blockedFingerprint },
        }
      : resolveVerdict({
          adapterResult,
          adapterBankCode: adapter.bankCode as never,
          duplicate,
          errorContext: null,
        });
    outcome.referenceNormalized = effectiveReference;
    // Persisted alongside bankCode so the status endpoint shows it.
    outcome.bankReference ??= effectiveReference;
    if (qr || ocrSource) {
      outcome.metadata = {
        ...outcome.metadata,
        ...(qr
          ? {
              qr: {
                type: qr.contentType,
                bank: qr.bankCode,
                referenceFromQr: qr.reference !== null,
                ocrSkipped: ocrSource === null,
              },
            }
          : {}),
        ...(ocrSource ? { ocr: { source: ocrSource, confidence: state.ocrConfidence } } : {}),
      };
    }

    return this.finalize(input, startedAt, outcome, state);
  }

  // ── 13E.3 — HTTP surface (submit / read / retry / review) ─────────

  /**
   * Create a PENDING verification row and enqueue it. BILLING source
   * rows are accepted but the full billing flow (billing_verifications
   * insert, credit grant, approval) is Step 16.
   */
  async submit(input: {
    user: AuthUser;
    merchantId: string;
    dto: CreateVerificationDto;
    requestId?: string;
  }): Promise<VerificationSubmittedResponseDto> {
    const { user, merchantId, dto } = input;

    // Tenant-scoped receipt; a SUB_MERCHANT may only verify their own uploads.
    const receipt = await this.receiptsRepo.findByIdForMerchant(dto.receiptId, merchantId);
    if (!receipt) {
      throw new ReceiptNotFoundError();
    }
    if (user.role === 'SUB_MERCHANT' && receipt.uploadedByUserId !== user.id) {
      throw new ForbiddenError('You can only verify receipts you uploaded.');
    }

    // Gate BEFORE creating the row: a merchant with no credits never
    // enters the queue. The 402/403 typed errors carry balance context.
    const gate = await this.credits.checkSubmissionAllowed(merchantId);
    if (!gate.allowed) {
      if (gate.reason === 'SUBSCRIPTION_EXPIRED') {
        throw new CreditsSubscriptionExpiredError(merchantId);
      }
      throw new CreditsExhaustedError(gate.balance);
    }

    // In-app warning the moment the gate says the balance is running
    // low. Fire-and-forget — notification failures never block a submit.
    if (gate.lowBalance) {
      this.notifications
        .notifyLowBalance(merchantId, gate.balance)
        .catch((err: unknown) =>
          this.logger.warn(
            `verification.low_balance.notify_failed error=${err instanceof Error ? err.message : String(err)}`,
          ),
        );
    }

    // TODO Step 16: create the billing_verifications row on BILLING source.
    const row = await this.repo.createPending({
      merchantId,
      verifiedByUserId: user.id,
      receiptId: dto.receiptId,
      source: dto.source,
      qrContent: dto.qrContent ?? null,
      qrType: dto.qrType ?? null,
      clientOcrText: dto.clientOcrText ?? null,
      clientOcrConfidence: dto.clientOcrConfidence ?? null,
    });

    this.audit.log({
      actorType: 'USER',
      actorUserId: user.id,
      action: 'verification.submitted',
      targetType: 'verification',
      targetId: row.id,
      requestId: input.requestId,
      metadata: {
        merchantId,
        receiptId: dto.receiptId,
        source: dto.source,
        // Type only — the payload may carry PII or tokens.
        qrType: dto.qrType ?? null,
        // Presence + confidence only; the OCR text itself never enters
        // the audit ledger.
        clientOcr:
          dto.clientOcrText !== undefined
            ? { provided: true, confidence: dto.clientOcrConfidence ?? null }
            : undefined,
        billing:
          dto.source === 'BILLING' ? { packageCode: dto.billingPackageCode ?? null } : undefined,
      },
    });

    await this.queue.enqueue(row.id);

    this.logger.log(`Verification ${row.id} submitted by ${user.id} (source=${dto.source})`);

    return {
      verificationId: row.id,
      status: 'PENDING' as const,
      createdAt: new Date().toISOString(),
      credits: {
        balance: gate.balance.toString(),
        unlimited: gate.unlimited,
        lowBalance: gate.lowBalance,
      },
    };
  }

  /**
   * Text-first submission (Phase 1). No receipt row, no storage object:
   * the worker consumes the supplied OCR/QR hints directly. The text is
   * still only a hint — bank detection, extraction and verdict stay here
   * on the server.
   */
  async submitText(input: {
    user: AuthUser;
    merchantId: string;
    dto: VerifyTextDto;
    requestId?: string;
  }): Promise<VerificationSubmittedResponseDto> {
    const { user, merchantId, dto } = input;

    // Same credit gate as the image path, before any row is created.
    const gate = await this.credits.checkSubmissionAllowed(merchantId);
    if (!gate.allowed) {
      if (gate.reason === 'SUBSCRIPTION_EXPIRED') {
        throw new CreditsSubscriptionExpiredError(merchantId);
      }
      throw new CreditsExhaustedError(gate.balance);
    }
    if (gate.lowBalance) {
      this.notifications
        .notifyLowBalance(merchantId, gate.balance)
        .catch((err: unknown) =>
          this.logger.warn(
            `verification.low_balance.notify_failed error=${err instanceof Error ? err.message : String(err)}`,
          ),
        );
    }

    const row = await this.repo.createPending({
      merchantId,
      verifiedByUserId: user.id,
      receiptId: null,
      source: dto.source,
      inputKind: 'TEXT_ONLY',
      ocrSource: dto.qrContent ? 'QR' : 'CLIENT',
      qrContent: dto.qrContent ?? null,
      qrType: dto.qrType ?? null,
      clientOcrText: dto.clientOcrText,
      clientOcrConfidence: dto.clientOcrConfidence,
    });

    this.audit.log({
      actorType: 'USER',
      actorUserId: user.id,
      action: 'verification.submitted_text',
      targetType: 'verification',
      targetId: row.id,
      requestId: input.requestId,
      metadata: {
        merchantId,
        source: dto.source,
        // Presence/confidence only — raw OCR text never enters the audit ledger.
        clientOcr: { provided: true, confidence: dto.clientOcrConfidence },
        qrType: dto.qrType ?? null,
        hintBankCode: dto.hintBankCode ?? null,
        hintReferenceProvided: dto.hintReference !== undefined,
      },
    });

    await this.queue.enqueueText(row.id);

    this.logger.log(`Text verification ${row.id} submitted by ${user.id} (source=${dto.source})`);

    return {
      verificationId: row.id,
      status: 'PENDING' as const,
      createdAt: new Date().toISOString(),
      credits: {
        balance: gate.balance.toString(),
        unlimited: gate.unlimited,
        lowBalance: gate.lowBalance,
      },
    };
  }

  /** GET /verifications/:id — tenant- and sub-merchant-scoped detail. */
  async findByIdForUser(input: {
    user: AuthUser;
    merchantId: string;
    verificationId: string;
  }): Promise<VerificationDetailDto> {
    const subMerchantUserId = input.user.role === 'SUB_MERCHANT' ? input.user.id : null;

    const row = await this.repo.findDetailById(
      input.verificationId,
      input.merchantId,
      subMerchantUserId,
    );
    if (!row) {
      throw new VerificationNotFoundError(input.verificationId);
    }

    let duplicateOf = null;
    if (row.status === 'DUPLICATE') {
      const { verificationId } = duplicateReferenceFromMetadata(
        (row.adapterMetadata ?? null) as Record<string, unknown> | null,
      );
      if (verificationId) {
        const fingerprintRow = await this.prisma.duplicateFingerprint.findUnique({
          where: {
            fingerprint: this.duplicates.computeFingerprint(
              /** cbe */ row.bankCode as never,
              row.referenceNormalized as string,
            ),
          },
        });
        duplicateOf = {
          verificationId,
          merchantId: fingerprintRow?.firstMerchantId ?? '',
        };
      }
    }

    return detailFromRow(row, duplicateOf);
  }

  /** GET /verifications — tenant-scoped, sub-merchant-scoped list. */
  async list(input: {
    user: AuthUser;
    merchantId: string;
    query: {
      page: number;
      pageSize: number;
      status?: string[];
      source?: 'TRANSACTION' | 'BILLING';
      bankCode?: string[];
      from?: string;
      to?: string;
      subMerchantId?: string;
      search?: string;
      sortBy: 'createdAt' | 'amountMinor';
      sortOrder: 'asc' | 'desc';
    };
  }): Promise<VerificationListResponseDto> {
    const { rows, total } = await this.repo.listSummaries({
      merchantId: input.merchantId,
      // Hard WHERE scope for SUB_MERCHANT callers; MERCHANT is tenant-wide.
      verifiedByUserId: input.user.role === 'SUB_MERCHANT' ? input.user.id : null,
      // MERCHANT drilldown filter; cannot apply with SUB role at once.
      subMerchantUserId:
        input.user.role === 'MERCHANT' ? (input.query.subMerchantId ?? null) : null,
      status: input.query.status ?? null,
      source: input.query.source ?? null,
      bankCode: input.query.bankCode ?? null,
      from: input.query.from ? new Date(input.query.from) : null,
      to: input.query.to ? new Date(input.query.to) : null,
      search: input.query.search ?? null,
      sortBy: input.query.sortBy,
      sortOrder: input.query.sortOrder,
      skip: (input.query.page - 1) * input.query.pageSize,
      take: input.query.pageSize,
    });

    return listFromRows(rows, total, input.query.page, input.query.pageSize);
  }

  /**
   * Retry an ERROR or NEEDS_REVIEW verification. VERIFIED / FAKE /
   * DUPLICATE are definitive — retrying them would hammer the bank
   * with a receipt that is already known (fake) or resolved.
   */
  async retry(input: {
    user: AuthUser;
    merchantId: string;
    verificationId: string;
  }): Promise<{ verificationId: string; status: 'PENDING' }> {
    if (input.user.role === 'SUB_MERCHANT') {
      throw new ForbiddenError('Only the merchant can retry a verification.');
    }

    const row = await this.repo.findDetailById(input.verificationId, input.merchantId, null);
    if (!row) {
      throw new VerificationNotFoundError(input.verificationId);
    }
    if (row.status !== 'ERROR' && row.status !== 'NEEDS_REVIEW') {
      throw new VerificationNotRetryableError(row.status);
    }

    await this.repo.resetForRetry(input.verificationId, input.merchantId);

    this.audit.log({
      actorType: 'USER',
      actorUserId: input.user.id,
      action: 'verification.retry_requested',
      targetType: 'verification',
      targetId: input.verificationId,
      metadata: { merchantId: input.merchantId, previousStatus: row.status },
    });

    await this.queue.retry(input.verificationId);

    return { verificationId: input.verificationId, status: 'PENDING' };
  }

  /**
   * Flag a verification for manual review (MERCHANT only, enforced at
   * the route). VERIFIED / DUPLICATE are terminal — flag them is noise.
   */
  async requestReview(input: {
    user: AuthUser;
    merchantId: string;
    verificationId: string;
    dto: RequestReviewDto;
  }): Promise<{ verificationId: string; reviewId: string; status: 'NEEDS_REVIEW' }> {
    const row = await this.repo.findDetailById(input.verificationId, input.merchantId, null);
    if (!row) {
      throw new VerificationNotFoundError(input.verificationId);
    }
    if (row.status === 'VERIFIED' || row.status === 'DUPLICATE' || row.status === 'PENDING') {
      throw new VerificationNotReviewableError(row.status);
    }

    const reviewId = await this.repo.updateStatusToNeedsReview(
      input.verificationId,
      input.merchantId,
      input.user.id,
      input.dto.reason,
    );
    if (!reviewId) {
      // updateMany raced with a concurrent verdict/terminal write.
      throw new VerificationNotReviewableError(row.status);
    }

    this.audit.log({
      actorType: 'USER',
      actorUserId: input.user.id,
      action: 'verification.review_requested',
      targetType: 'verification',
      targetId: input.verificationId,
      metadata: {
        merchantId: input.merchantId,
        reviewId,
        previousStatus: row.status,
      },
    });

    return {
      verificationId: input.verificationId,
      reviewId,
      status: 'NEEDS_REVIEW',
    };
  }

  // ── Completion ──────────────────────────────────────────────────────────

  /**
   * Single exit path: writes outcome + transaction projection in ONE
   * transaction, then audits AFTER commit (a rollback must not lose
   * the audit trail — and an audit inside the tx would be rolled
   * back with it).
   */
  private async finalize(
    input: ProcessInput,
    startedAt: number,
    outcome: VerdictOutcome,
    stage: DetectionStageResult | null = null,
  ): Promise<VerificationResult> {
    const durationMs = Date.now() - startedAt;
    outcome.errorMessage ??= outcome.status === 'ERROR' ? 'Verification could not complete.' : null;
    // Persisted columns are DB enums: a test-only registry code like
    // TEST_BANK is not one. Keep verdict + reference; drop just the code.
    outcome.bankCode = normalizeBankCodeForDb(outcome.bankCode) as BankCode | null;

    await this.prisma.$transaction(async (tx) => {
      await this.repo.updateWithOutcome(tx, input.verificationId, outcome, durationMs);

      if (outcome.status === 'VERIFIED') {
        // Projection must not open its own transaction (Watch #3):
        // pass the caller's tx through.
        const source = await this.repo.getSource(tx, input.verificationId);
        if (source === 'TRANSACTION') {
          await this.projector.project(tx, input.verificationId, outcome);
        }
      }
    });

    this.audit.log({
      actorType: 'SYSTEM',
      actorUserId: input.requestedByUserId,
      action: `verification.${outcome.status.toLowerCase()}`,
      targetType: 'verification',
      targetId: input.verificationId,
      requestId: input.requestId,
      metadata: {
        merchantId: input.merchantId,
        status: outcome.status,
        bankCode: outcome.bankCode ?? undefined,
        errorCode: outcome.errorCode ?? undefined,
        durationMs,
        // ocr confidence is a number, safe to audit
        ocrConfidence: stage?.ocrConfidence ?? undefined,
      },
    });

    this.logger.log(
      `Verification ${input.verificationId} outcome=${outcome.status} durationMs=${durationMs}`,
    );

    return {
      id: input.verificationId,
      status: outcome.status,
      bankCode: outcome.bankCode ?? null,
      bankReference: outcome.bankReference ?? null,
      amountMinor: outcome.amountMinor ?? null,
      senderName: outcome.senderName ?? null,
      receiverName: outcome.receiverName ?? null,
      paidAt: outcome.paidAt ?? null,
      ocrConfidence: stage?.ocrConfidence ?? null,
      errorCode: outcome.errorCode ?? null,
      durationMs,
      retryable: outcome.retryable ?? false,
      duplicateOfVerificationId: outcome.duplicateOfVerificationId ?? null,
      needsSupplementary: outcome.needsSupplementary ?? null,
    };
  }

  // ── 13E.4 — Link receipt image to existing verification (post-OCR-first) ──
  /**
   * Links an already-uploaded receipt image to a verification that was
   * created via the text-first path (receiptId = null). Called by the
   * mobile app after verification completes so the receipt image is
   * available in R2 for admin review / find-by-reference.
   *
   * Tenant-scoped: the receipt must belong to the same merchant.
   * Only verifications with no existing receipt can be linked.
   */
  async linkReceipt(input: {
    verificationId: string;
    merchantId: string;
    receiptId: string;
    userId: string;
  }): Promise<{ verificationId: string; receiptId: string }> {
    const verification = await this.prisma.verification.findFirst({
      where: {
        id: input.verificationId,
        merchantId: input.merchantId,
      },
      select: { id: true, receiptId: true, status: true },
    });
    if (!verification) {
      throw new VerificationNotFoundError(input.verificationId);
    }
    if (verification.receiptId) {
      throw new BadRequestException(
        'This verification already has a receipt linked.',
      );
    }

    const receipt = await this.receiptsRepo.findByIdForMerchant(
      input.receiptId,
      input.merchantId,
    );
    if (!receipt) {
      throw new ReceiptNotFoundError();
    }

    const updated = await this.prisma.verification.update({
      where: { id: input.verificationId },
      data: { receiptId: input.receiptId },
      select: { id: true, receiptId: true },
    });

    this.audit.log({
      actorType: 'USER',
      actorUserId: input.userId,
      action: 'verification.receipt_linked',
      targetType: 'verification',
      targetId: input.verificationId,
      metadata: {
        merchantId: input.merchantId,
        receiptId: input.receiptId,
      },
    });

    this.logger.log(
      `Receipt ${input.receiptId} linked to verification ${input.verificationId}`,
    );

    return {
      verificationId: updated.id,
      receiptId: updated.receiptId!,
    };
  }
}
