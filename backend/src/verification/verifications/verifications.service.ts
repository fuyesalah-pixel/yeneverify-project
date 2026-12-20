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
    // QR is tried first. OCR/text is also used as fallback when QR routing fails.
    const qr = verification.qrContent
      ? resolveQrHints(verification.qrContent, verification.qrType)
      : null;

    // ── Stage 1: OCR/text (cached/client first; server OCR only when needed) ──
    let ocrText = verification.ocrRawText;
    let ocrSource: 'cached' | 'client' | 'server' | null = ocrText ? 'cached' : null;
    const state: DetectionStageResult = {
      ocrConfidence: verification.ocrConfidence?.toNumber() ?? null,
      bankCode: null,
      referenceNormalized: null,
    };

    const ensureOcrText = async (): Promise<string | null> => {
      if (ocrText) return ocrText;
      const clientOcr = usableClientOcr(
        verification.clientOcrText,
        verification.clientOcrConfidence?.toNumber(),
      );
      if (clientOcr) {
        ocrText = clientOcr.text;
        state.ocrConfidence = clientOcr.confidence;
        ocrSource = 'client';
        await this.repo.persistOcr(verification.id, clientOcr.text, clientOcr.confidence);
        return ocrText;
      }
      if (verification.receipt) {
        const bytes = await this.storage.getObject(verification.receipt.storageKey);
        const ocr = await this.ocr.recognize(bytes, verification.receipt.mimeType);
        if (!ocr.text) throw new Error('empty result');
        ocrText = ocr.text;
        ocrSource = 'server';
        state.ocrConfidence = ocr.confidence;
        await this.repo.persistOcr(verification.id, ocrText, ocr.confidence);
        return ocrText;
      }
      return null;
    };

    let adapter: BankAdapter | null = null;
    let detectionConfidence: number | null = null;
    let qrPrimary = false;

    if (qr?.reference && qr.bankCode) {
      try {
        adapter = this.registry.get(qr.bankCode);
        detectionConfidence = 1;
        qrPrimary = true;
        this.logger.log(
          `Verification ${verification.id} QR hint type=${qr.contentType} bank=${qr.bankCode} — trying QR first (request ${requestId})`,
        );
      } catch {
        adapter = null;
      }
    }

    if (!adapter) {
      try {
        await ensureOcrText();
      } catch (err) {
        return this.finalize(input, startedAt, {
          status: 'ERROR',
          errorCode: 'VERIFICATION_OCR_FAILED',
          errorMessage: 'Could not extract text from the receipt image.',
          metadata: { stage: 'ocr', reason: err instanceof Error ? err.message : 'unknown' },
        });
      }
      if (!ocrText) {
        return this.finalize(input, startedAt, {
          status: 'ERROR',
          errorCode: 'VERIFICATION_OCR_FAILED',
          errorMessage: 'Could not read the receipt text clearly enough. Please upload a clearer image.',
          metadata: { stage: 'ocr', reason: 'client_ocr_unusable', source: 'client' },
        });
      }
    }

    if (!adapter) {
      const detection = this.registry.detectBest(ocrText ?? '');
      if (!detection) {
        return this.finalize(input, startedAt, {
          status: 'ERROR',
          errorCode: 'BANK_NOT_DETECTED',
          errorMessage: 'Could not determine which bank issued this receipt.',
          metadata: { stage: 'detect' },
        });
      }
      adapter = detection.adapter;
      detectionConfidence = detection.confidence;
    }
    state.bankCode = adapter.bankCode as DetectionStageResult['bankCode'];

    const attempt = async (
      attemptAdapter: BankAdapter,
      attemptReference: string,
      attemptSource: 'qr' | 'ocr',
    ): Promise<{ outcome: VerdictOutcome; state: DetectionStageResult }> => {
      const localState: DetectionStageResult = {
        ocrConfidence: state.ocrConfidence,
        bankCode: attemptAdapter.bankCode as DetectionStageResult['bankCode'],
        referenceNormalized: null,
      };
      const referenceNormalized = normalizeReference(attemptReference);
      localState.referenceNormalized = referenceNormalized;

      const merchant = await this.prisma.merchant.findUnique({
        where: { id: input.merchantId },
        select: { verificationAccounts: true },
      });
      const ocrSupplementary = attemptAdapter.extractSupplementary?.(ocrText ?? '') ?? {};
      const configuredSupplementary = buildSupplementaryData(
        attemptAdapter.bankCode,
        merchant?.verificationAccounts,
      );
      const adapterInput: VerifyInput = {
        reference: attemptReference,
        referenceNormalized,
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
        `Verification ${verification.id} → ${attemptAdapter.bankCode} ref=${referenceNormalized} source=${attemptSource} (request ${requestId})`,
      );

      let adapterResult;
      try {
        adapterResult = await attemptAdapter.verify(adapterInput);
      } catch (err) {
        adapterResult = {
          status: 'ERROR' as const,
          errorCode: 'BANK_ADAPTER_ERROR',
          errorMessage: 'The bank adapter failed unexpectedly.',
          retryable: true,
          metadata: { stage: 'adapter', reason: err instanceof Error ? err.message : 'unknown' },
        };
      }

      let effectiveReference = referenceNormalized;
      const variantRecovery = await recoverWithReferenceVariants({
        adapter: attemptAdapter,
        input: adapterInput,
        result: adapterResult,
      });
      if (variantRecovery.matchedVariant) {
        adapterResult = variantRecovery.result;
        effectiveReference = variantRecovery.matchedVariant;
        localState.referenceNormalized = effectiveReference;
      } else if (variantRecovery.triedVariants.length > 0) {
        adapterResult = variantRecovery.result;
      }

      let duplicate = null;
      let blockedFingerprint: string | null = null;
      if (adapterResult.status === 'VERIFIED' && DB_BANK_CODES.has(attemptAdapter.bankCode)) {
        const fingerprint = this.duplicates.computeFingerprint(
          attemptAdapter.bankCode as never,
          effectiveReference,
        );
        const existing = await this.duplicates.check(fingerprint);
        if (existing?.blockedAt) {
          blockedFingerprint = fingerprint;
        } else if (existing) {
          await this.duplicates.incrementHits(fingerprint);
          duplicate = existing;
        } else {
          await this.duplicates.record(fingerprint, {
            firstVerificationId: verification.id,
            firstMerchantId: input.merchantId,
            bankCode: attemptAdapter.bankCode as never,
            bankReference: effectiveReference,
          });
        }
      }

      const outcome: VerdictOutcome = blockedFingerprint
        ? {
            status: 'FAKE',
            bankCode: attemptAdapter.bankCode as never,
            errorCode: 'VERIFICATION_FINGERPRINT_BLOCKED',
            errorMessage: 'This receipt has been blocked by an administrator.',
            metadata: { blockedFingerprint: true, fingerprint: blockedFingerprint },
          }
        : resolveVerdict({
            adapterResult,
            adapterBankCode: attemptAdapter.bankCode as never,
            duplicate,
            errorContext: null,
          });
      outcome.referenceNormalized = effectiveReference;
      outcome.bankReference ??= effectiveReference;
      outcome.metadata = {
        ...outcome.metadata,
        verificationRoute: attemptSource,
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
      return { outcome, state: localState };
    };

    let outcome: VerdictOutcome;
    if (qrPrimary && qr?.reference && adapter) {
      const qrAttempt = await attempt(adapter, qr.reference, 'qr');
      outcome = qrAttempt.outcome;
      state.bankCode = qrAttempt.state.bankCode;
      state.referenceNormalized = qrAttempt.state.referenceNormalized;

      const qrFailed = outcome.status === 'ERROR' || outcome.status === 'FAKE';
      if (qrFailed) {
        try {
          await ensureOcrText();
        } catch {
          // Keep QR outcome when OCR fallback is unavailable.
        }
        if (ocrText) {
          const detection = this.registry.detectBest(ocrText);
          const ocrAdapter = detection?.adapter ?? null;
          const ocrReference = ocrAdapter ? ocrAdapter.extractReference(ocrText) : null;
          const differentRoute =
            !!ocrAdapter &&
            !!ocrReference &&
            (ocrAdapter.bankCode !== adapter.bankCode ||
              normalizeReference(ocrReference) !== normalizeReference(qr.reference));
          if (ocrAdapter && ocrReference && differentRoute) {
            this.logger.warn(
              `Verification ${verification.id} QR route failed (${outcome.status}); falling back to OCR/text route bank=${ocrAdapter.bankCode} (request ${requestId})`,
            );
            const ocrAttempt = await attempt(ocrAdapter, ocrReference, 'ocr');
            outcome = ocrAttempt.outcome;
            state.bankCode = ocrAttempt.state.bankCode;
            state.referenceNormalized = ocrAttempt.state.referenceNormalized;
            outcome.metadata = {
              ...outcome.metadata,
              fallbackFromQr: {
                qrBank: adapter.bankCode,
                qrReference: normalizeReference(qr.reference),
                qrStatus: qrAttempt.outcome.status,
              },
            };
          }
        }
      }
    } else {
      const ocrTextReady = await ensureOcrText().catch((err) => {
        throw err;
      });
      if (!ocrTextReady) {
        return this.finalize(input, startedAt, {
          status: 'ERROR',
          errorCode: 'VERIFICATION_OCR_FAILED',
          errorMessage: 'Could not read the receipt text clearly enough. Please upload a clearer image.',
          metadata: { stage: 'ocr', reason: 'client_ocr_unusable', source: 'client' },
        });
      }
      const detection = this.registry.detectBest(ocrText ?? '');
      if (!detection) {
        return this.finalize(input, startedAt, {
          status: 'ERROR',
          errorCode: 'BANK_NOT_DETECTED',
          errorMessage: 'Could not determine which bank issued this receipt.',
          metadata: { stage: 'detect' },
        });
      }
      adapter = detection.adapter;
      detectionConfidence = detection.confidence;
      state.bankCode = adapter.bankCode as DetectionStageResult['bankCode'];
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
      const ocrAttempt = await attempt(adapter, reference, 'ocr');
      outcome = ocrAttempt.outcome;
      state.bankCode = ocrAttempt.state.bankCode;
      state.referenceNormalized = ocrAttempt.state.referenceNormalized;
    }

    if (detectionConfidence != null) {
      outcome.metadata = { ...outcome.metadata, detectionConfidence };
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
  /**
   * Merchant-facing summary for "how much today / this week / this month"
   * and per-sub-merchant totals. Counts VERIFIED verifications only for
   * amount totals; also returns failed/pending counts for context.
   */
  async summary(input: { user: AuthUser; merchantId: string }) {
    const now = new Date();
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const start7 = new Date(startOfToday.getTime() - 6 * 24 * 60 * 60 * 1000);
    const start30 = new Date(startOfToday.getTime() - 29 * 24 * 60 * 60 * 1000);

    const baseWhere = {
      merchantId: input.merchantId,
      ...(input.user.role === 'SUB_MERCHANT' ? { verifiedByUserId: input.user.id } : {}),
    };

    const [today, last7, last30, byMember, recent] = await Promise.all([
      this.prisma.verification.groupBy({
        by: ['status'],
        where: { ...baseWhere, createdAt: { gte: startOfToday } },
        _count: { _all: true },
        _sum: { amountMinor: true },
      }),
      this.prisma.verification.groupBy({
        by: ['status'],
        where: { ...baseWhere, createdAt: { gte: start7 } },
        _count: { _all: true },
        _sum: { amountMinor: true },
      }),
      this.prisma.verification.groupBy({
        by: ['status'],
        where: { ...baseWhere, createdAt: { gte: start30 } },
        _count: { _all: true },
        _sum: { amountMinor: true },
      }),
      input.user.role === 'MERCHANT'
        ? this.prisma.verification.groupBy({
            by: ['verifiedByUserId', 'status'],
            where: { ...baseWhere, createdAt: { gte: start30 } },
            _count: { _all: true },
            _sum: { amountMinor: true },
          })
        : Promise.resolve([] as any[]),
      this.prisma.verification.findMany({
        where: baseWhere,
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true, status: true, amountMinor: true, bankCode: true, bankReference: true,
          createdAt: true, verifiedByUserId: true,
          verifiedBy: { select: { fullName: true, phone: true } },
        },
      }),
    ]);

    const pack = (rows: any[]) => {
      let verifiedCount = 0, failedCount = 0, pendingCount = 0, verifiedAmountMinor = 0n;
      for (const r of rows) {
        const count = r._count?._all ?? 0;
        const amount = BigInt(r._sum?.amountMinor ?? 0);
        if (r.status === 'VERIFIED') { verifiedCount += count; verifiedAmountMinor += amount; }
        else if (r.status === 'FAKE') { failedCount += count; }
        else { pendingCount += count; }
      }
      return {
        verifiedCount,
        verifiedAmountMinor: verifiedAmountMinor.toString(),
        failedCount,
        pendingCount,
      };
    };

    const memberMap = new Map<string, any>();
    for (const r of byMember as any[]) {
      const key = r.verifiedByUserId as string;
      const entry = memberMap.get(key) ?? { userId: key, verifiedCount: 0, verifiedAmountMinor: 0n, failedCount: 0, pendingCount: 0 };
      const count = r._count?._all ?? 0;
      const amount = BigInt(r._sum?.amountMinor ?? 0);
      if (r.status === 'VERIFIED') { entry.verifiedCount += count; entry.verifiedAmountMinor += amount; }
      else if (r.status === 'FAKE') { entry.failedCount += count; }
      else { entry.pendingCount += count; }
      memberMap.set(key, entry);
    }
    const memberIds = [...memberMap.keys()];
    const members = memberIds.length
      ? await this.prisma.subMerchant.findMany({
          where: { merchantId: input.merchantId, userId: { in: memberIds } },
          select: { userId: true, branchLabel: true, status: true, user: { select: { fullName: true, phone: true } } },
        })
      : [];
    const memberInfo = new Map(members.map((m) => [m.userId, m]));
    const bySubMerchant = [...memberMap.values()].map((m) => {
      const info = memberInfo.get(m.userId);
      const phone = info?.user.phone ?? null;
      const phoneMasked = phone
        ? (phone.startsWith('+251') && phone.length > 6 ? `+251*****${phone.slice(-2)}` : phone)
        : null;
      return {
        userId: m.userId,
        name: info?.user.fullName ?? null,
        phoneMasked,
        branchLabel: info?.branchLabel ?? null,
        status: info?.status ?? null,
        verifiedCount: m.verifiedCount,
        verifiedAmountMinor: m.verifiedAmountMinor.toString(),
        failedCount: m.failedCount,
        pendingCount: m.pendingCount,
      };
    }).sort((a, b) => {
      const diff = BigInt(b.verifiedAmountMinor) - BigInt(a.verifiedAmountMinor);
      return diff > 0n ? 1 : diff < 0n ? -1 : 0;
    });

    return {
      today: pack(today as any[]),
      last7Days: pack(last7 as any[]),
      last30Days: pack(last30 as any[]),
      bySubMerchant,
      recent: recent.map((v) => ({
        id: v.id,
        status: v.status,
        amountMinor: v.amountMinor?.toString() ?? null,
        bankCode: v.bankCode,
        bankReference: v.bankReference,
        createdAt: v.createdAt.toISOString(),
        verifiedBy: { id: v.verifiedByUserId, name: v.verifiedBy?.fullName ?? null },
      })),
    };
  }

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
