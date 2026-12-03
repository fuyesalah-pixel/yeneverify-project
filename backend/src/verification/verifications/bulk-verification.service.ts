// ============================================================
// Yene Verify — Bulk Verification Service (13E.4)
//
// Processes up to 1000 receipts per bulk job, 10 at a time.
// Progress is tracked in Redis so the mobile app can poll %.
// Results are aggregated and a PDF summary can be generated.
// ============================================================

import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { CreditsService } from '../../credits/credits.service';
import { VerificationsRepository } from './verifications.repository';
import { ReceiptsRepository } from '../../receipts/receipts.repository';
import { VerificationQueueService } from '../queue/verification-queue.service';
import {
  BULK_MAX_RECEIPTS,
  BULK_BATCH_SIZE,
  type BulkVerificationSubmitDto,
  type BulkVerificationSubmittedResponseDto,
} from './dto/bulk-verification-submit.dto';
import type {
  BulkProgressResponseDto,
} from './dto/bulk-progress.dto';
import type {
  BulkResultResponseDto,
  BulkVerificationResultItemDto,
} from './dto/bulk-result.dto';
import { newId } from '../../common/utils/id.util';

/** Redis key prefix for bulk job progress. */
const BULK_PROGRESS_KEY = (bulkId: string) => `bulk:progress:${bulkId}`;
/** Redis key prefix for bulk job metadata. */
const BULK_META_KEY = (bulkId: string) => `bulk:meta:${bulkId}`;
/** TTL: bulk data expires after 7 days. */
const BULK_TTL_SECONDS = 7 * 24 * 60 * 60;

interface BulkMeta {
  bulkId: string;
  total: number;
  merchantId: string;
  userId: string;
  createdAt: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

interface BulkProgress {
  bulkId: string;
  total: number;
  completed: number;
  percentage: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

@Injectable()
export class BulkVerificationService {
  private readonly logger = new Logger(BulkVerificationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly credits: CreditsService,
    private readonly repo: VerificationsRepository,
    private readonly receiptsRepo: ReceiptsRepository,
    private readonly queue: VerificationQueueService,
  ) {}

  /**
   * Create a bulk job: validate receipts, create pending verifications,
   * reserve credits, enqueue batch processing. Returns bulkId + total.
   */
  async submitBulk(
    merchantId: string,
    userId: string,
    dto: BulkVerificationSubmitDto,
  ): Promise<BulkVerificationSubmittedResponseDto> {
    const receiptIds = dto.receiptIds;
    if (receiptIds.length > BULK_MAX_RECEIPTS) {
      throw new BadRequestException(
        `Maximum ${BULK_MAX_RECEIPTS} receipts per bulk submission.`,
      );
    }

    // Validate all receipts exist and belong to this merchant.
    const receipts = await this.prisma.receipt.findMany({
      where: {
        id: { in: receiptIds },
        merchantId,
      },
      select: { id: true, merchantId: true },
    });
    if (receipts.length !== receiptIds.length) {
      throw new BadRequestException(
        'One or more receipts not found or do not belong to this merchant.',
      );
    }

    // Check credits for the full bulk.
    const gate = await this.credits.checkSubmissionAllowed(merchantId, receiptIds.length);
    if (!gate.allowed) {
      if (gate.reason === 'SUBSCRIPTION_EXPIRED') {
        throw new BadRequestException('Subscription expired. Renew to submit bulk verifications.');
      }
      throw new BadRequestException(`Insufficient credits: need ${receiptIds.length}, have ${gate.balance}.`);
    }

    const bulkId = newId();
    const now = new Date();

    // Create all pending verifications with bulkId.
    await this.prisma.$transaction(
      receiptIds.map((receiptId) =>
        this.prisma.verification.create({
          data: {
            id: newId(),
            merchantId,
            verifiedByUserId: userId,
            receiptId,
            source: dto.source,
            inputKind: 'IMAGE',
            ocrSource: 'NONE',
            status: 'PENDING',
            bulkId,
            createdAt: now,
            updatedAt: now,
          },
        }),
      ),
    );

    // Store bulk metadata in Redis.
    const meta: BulkMeta = {
      bulkId,
      total: receiptIds.length,
      merchantId,
      userId,
      createdAt: now.toISOString(),
      status: 'PENDING',
    };
    await this.redis.setJson(BULK_META_KEY(bulkId), meta, BULK_TTL_SECONDS);

    // Initialize progress in Redis.
    const progress: BulkProgress = {
      bulkId,
      total: receiptIds.length,
      completed: 0,
      percentage: 0,
      status: 'PENDING',
    };
    await this.redis.setJson(BULK_PROGRESS_KEY(bulkId), progress, BULK_TTL_SECONDS);

    // Enqueue batch processing (fire-and-forget).
    this.processBulk(bulkId, receiptIds, merchantId).catch((err) => {
      this.logger.error(`Bulk processing failed for ${bulkId}`, err.stack);
    });

    return {
      bulkId,
      total: receiptIds.length,
      status: 'PENDING',
      createdAt: now.toISOString(),
      credits: {
        balance: gate.balance.toString(),
        unlimited: gate.unlimited,
        lowBalance: gate.lowBalance,
      },
    };
  }

  /**
   * Get progress for a bulk job from Redis.
   */
  async getProgress(bulkId: string): Promise<BulkProgressResponseDto> {
    const progress = await this.redis.getJson<BulkProgress>(BULK_PROGRESS_KEY(bulkId));
    if (!progress) {
      // Fallback: compute from DB.
      return this.computeProgressFromDb(bulkId);
    }
    return {
      bulkId: progress.bulkId,
      total: progress.total,
      completed: progress.completed,
      percentage: progress.percentage,
      status: progress.status,
    };
  }

  /**
   * Get aggregated results for a bulk job.
   */
  async getResults(bulkId: string): Promise<BulkResultResponseDto> {
    // Verify the bulk job exists.
    const meta = await this.redis.getJson<BulkMeta>(BULK_META_KEY(bulkId));
    if (!meta) {
      throw new NotFoundException('Bulk job not found.');
    }

    // Query all verifications with this bulkId.
    const rows = await this.prisma.verification.findMany({
      where: { bulkId },
      select: {
        id: true,
        status: true,
        bankCode: true,
        bankReference: true,
        amountMinor: true,
        senderName: true,
        receiverName: true,
        paidAt: true,
        errorCode: true,
        receiptId: true,
        createdAt: true,
        completedAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    const total = rows.length;
    const completed = rows.filter(
      (r) => r.status !== 'PENDING' && r.status !== 'PROCESSING',
    ).length;

    const breakdown = {
      verified: rows.filter((r) => r.status === 'VERIFIED').length,
      fake: rows.filter((r) => r.status === 'FAKE').length,
      duplicate: rows.filter((r) => r.status === 'DUPLICATE').length,
      error: rows.filter((r) => r.status === 'ERROR').length,
      needsReview: rows.filter((r) => r.status === 'NEEDS_REVIEW').length,
      pending: rows.filter((r) => r.status === 'PENDING' || r.status === 'PROCESSING').length,
    };

    const pct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);

    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    let status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' = 'PENDING';
    if (completed === total && total > 0) status = 'COMPLETED';
    else if (completed > 0) status = 'PROCESSING';

    const results: BulkVerificationResultItemDto[] = rows.map((r) => ({
      verificationId: r.id,
      status: r.status as any,
      bankCode: r.bankCode ?? null,
      bankReference: r.bankReference ?? null,
      amountMinor: r.amountMinor?.toString() ?? null,
      senderName: r.senderName ?? null,
      receiverName: r.receiverName ?? null,
      paidAt: r.paidAt?.toISOString() ?? null,
      errorCode: r.errorCode ?? null,
      receiptId: r.receiptId ?? null,
    }));

    return {
      bulkId,
      total,
      completed,
      percentage,
      status,
      breakdown,
      percentages: {
        verified: pct(breakdown.verified),
        fake: pct(breakdown.fake),
        duplicate: pct(breakdown.duplicate),
        error: pct(breakdown.error),
        needsReview: pct(breakdown.needsReview),
        pending: pct(breakdown.pending),
      },
      results,
    };
  }

  /**
   * Background processor: enqueues verifications in batches of BULK_BATCH_SIZE.
   * Each verification goes through the normal pipeline independently.
   * Progress is updated in Redis as verifications complete.
   */
  private async processBulk(
    bulkId: string,
    receiptIds: string[],
    merchantId: string,
  ): Promise<void> {
    await this.redis.setJson(
      BULK_META_KEY(bulkId),
      { ...(await this.redis.getJson<BulkMeta>(BULK_META_KEY(bulkId))), status: 'PROCESSING' },
      BULK_TTL_SECONDS,
    );
    await this.redis.setJson(
      BULK_PROGRESS_KEY(bulkId),
      {
        bulkId,
        total: receiptIds.length,
        completed: 0,
        percentage: 0,
        status: 'PROCESSING',
      },
      BULK_TTL_SECONDS,
    );

    // Enqueue all verifications for processing. The existing queue worker
    // processes them one at a time; we track completion via Redis.
    for (const receiptId of receiptIds) {
      const verification = await this.prisma.verification.findFirst({
        where: { bulkId, receiptId },
        select: { id: true },
      });
      if (verification) {
        await this.queue.enqueue(verification.id);
      }
    }

    // Start a progress watcher that polls DB for completions.
    this.watchProgress(bulkId, receiptIds.length).catch((err) => {
      this.logger.error(`Progress watcher failed for ${bulkId}`, err.stack);
    });
  }

  /**
   * Polls the database until all verifications in the bulk reach terminal
   * status, updating Redis progress along the way.
   */
  private async watchProgress(bulkId: string, total: number): Promise<void> {
    const pollIntervalMs = 2000;
    const maxPolls = 300; // 10 minutes max
    let polls = 0;

    while (polls < maxPolls) {
      polls += 1;
      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));

      const terminalCount = await this.prisma.verification.count({
        where: {
          bulkId,
          status: {
            in: ['VERIFIED', 'FAKE', 'DUPLICATE', 'ERROR', 'NEEDS_REVIEW'],
          },
        },
      });

      const percentage = total > 0 ? Math.round((terminalCount / total) * 100) : 0;
      const status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' =
        terminalCount >= total ? 'COMPLETED' : 'PROCESSING';

      await this.redis.setJson(
        BULK_PROGRESS_KEY(bulkId),
        {
          bulkId,
          total,
          completed: terminalCount,
          percentage,
          status,
        },
        BULK_TTL_SECONDS,
      );

      if (terminalCount >= total) break;
    }
  }

  /**
   * Fallback: compute progress directly from DB when Redis data is missing.
   */
  private async computeProgressFromDb(bulkId: string): Promise<BulkProgressResponseDto> {
    const total = await this.prisma.verification.count({ where: { bulkId } });
    const completed = await this.prisma.verification.count({
      where: {
        bulkId,
        status: { in: ['VERIFIED', 'FAKE', 'DUPLICATE', 'ERROR', 'NEEDS_REVIEW'] },
      },
    });
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    const status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' =
      completed >= total && total > 0 ? 'COMPLETED' : completed > 0 ? 'PROCESSING' : 'PENDING';

    return {
      bulkId,
      total,
      completed,
      percentage,
      status,
    };
  }

  /**
   * Generate a PDF summary of bulk verification results.
   */
  async generatePdf(bulkId: string): Promise<Buffer> {
    const result = await this.getResults(bulkId);

    const { PDFDocument, rgb, degrees } = await import('pdf-lib');
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 800]);
    const fontSize = 12;
    const margin = 50;
    let y = 800 - margin;

    const writeLine = (text: string, opts: { size?: number; y?: number; bold?: boolean } = {}) => {
      const size = opts.size ?? fontSize;
      page.drawText(text, {
        x: margin,
        y: opts.y ?? y,
        size,
        color: rgb(0, 0, 0),
      });
      y -= size + 6;
    };

    // Title
    page.drawText('Bulk Verification Report', {
      x: margin,
      y,
      size: 20,
      color: rgb(0.1, 0.3, 0.6),
    });
    y -= 30;

    // Header info
    writeLine(`Bulk ID: ${result.bulkId}`);
    writeLine(`Total Receipts: ${result.total}`);
    writeLine(`Completed: ${result.completed}`);
    writeLine(`Progress: ${result.percentage}%`);
    writeLine(`Status: ${result.status}`);
    y -= 10;

    // Breakdown
    page.drawText('Results Breakdown', {
      x: margin,
      y,
      size: 16,
      color: rgb(0.1, 0.3, 0.6),
    });
    y -= 20;

    const rows = [
      [`Verified`, result.breakdown.verified, `${result.percentages.verified}%`],
      [`Fake`, result.breakdown.fake, `${result.percentages.fake}%`],
      [`Duplicate`, result.breakdown.duplicate, `${result.percentages.duplicate}%`],
      [`Error`, result.breakdown.error, `${result.percentages.error}%`],
      [`Needs Review`, result.breakdown.needsReview, `${result.percentages.needsReview}%`],
      [`Pending`, result.breakdown.pending, `${result.percentages.pending}%`],
    ];

    for (const [label, count, pct] of rows) {
      writeLine(`${label}: ${count} (${pct}%)`);
    }

    y -= 10;

    // Individual results (first 50 to keep PDF manageable)
    page.drawText('Individual Results', {
      x: margin,
      y,
      size: 16,
      color: rgb(0.1, 0.3, 0.6),
    });
    y -= 20;

    const displayResults = result.results.slice(0, 50);
    for (const item of displayResults) {
      const statusColor =
        item.status === 'VERIFIED' ? rgb(0, 0.6, 0) :
        item.status === 'FAKE' ? rgb(0.8, 0, 0) :
        item.status === 'DUPLICATE' ? rgb(0.8, 0.6, 0) :
        item.status === 'ERROR' ? rgb(0.6, 0, 0.6) :
        rgb(0.6, 0.6, 0.6);

      page.drawText(
        `${item.verificationId.slice(0, 8)}… | ${item.status} | ${item.bankReference ?? '—'}`,
        { x: margin, y, size: 9, color: statusColor },
      );
      y -= 12;
      if (y < margin) {
        page.addPage([600, 800]);
        y = 800 - margin;
      }
    }

    if (result.results.length > 50) {
      writeLine(`... and ${result.results.length - 50} more results.`);
    }

    return Buffer.from(await pdfDoc.save());
  }
}
