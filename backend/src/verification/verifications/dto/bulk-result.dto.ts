// ============================================================
// Yene Verify — Bulk Result DTO (13E.4)
// ============================================================

import { z } from 'zod';
import { BANK_CODES } from './create-verification.dto';

export const BulkVerificationResultItemDtoSchema = z.object({
  verificationId: z.string(),
  status: z.enum([
    'PENDING',
    'VERIFIED',
    'FAKE',
    'DUPLICATE',
    'NEEDS_REVIEW',
    'ERROR',
  ]),
  bankCode: z.enum(BANK_CODES).nullable(),
  bankReference: z.string().nullable(),
  amountMinor: z.string().nullable(),
  senderName: z.string().nullable(),
  receiverName: z.string().nullable(),
  paidAt: z.string().nullable(),
  errorCode: z.string().nullable(),
  receiptId: z.string().nullable(),
});

export type BulkVerificationResultItemDto = z.infer<
  typeof BulkVerificationResultItemDtoSchema
>;

export const BulkResultResponseDtoSchema = z.object({
  bulkId: z.string(),
  total: z.number().int().min(0),
  completed: z.number().int().min(0),
  percentage: z.number().min(0).max(100),
  status: z.enum([
    'PENDING',
    'PROCESSING',
    'COMPLETED',
    'FAILED',
  ]),
  breakdown: z.object({
    verified: z.number().int().min(0),
    fake: z.number().int().min(0),
    duplicate: z.number().int().min(0),
    error: z.number().int().min(0),
    needsReview: z.number().int().min(0),
    pending: z.number().int().min(0),
  }),
  percentages: z.object({
    verified: z.number().min(0).max(100),
    fake: z.number().min(0).max(100),
    duplicate: z.number().min(0).max(100),
    error: z.number().min(0).max(100),
    needsReview: z.number().min(0).max(100),
    pending: z.number().min(0).max(100),
  }),
  results: z.array(BulkVerificationResultItemDtoSchema),
});

export type BulkResultResponseDto = z.infer<
  typeof BulkResultResponseDtoSchema
>;
