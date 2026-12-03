// ============================================================
// Yene Verify — Bulk Verification Submit DTO (13E.4)
// ============================================================

import { z } from 'zod';
import { BILLING_PACKAGE_CODES } from './create-verification.dto';

/** Maximum receipts allowed in a single bulk submission. */
export const BULK_MAX_RECEIPTS = 1000;

/** Number of verifications processed concurrently per batch. */
export const BULK_BATCH_SIZE = 10;

export const BulkVerificationSubmitDtoSchema = z.object({
  receiptIds: z
    .array(z.string().uuid('Each receiptId must be a valid UUID'))
    .min(1, 'At least one receipt is required.')
    .max(BULK_MAX_RECEIPTS, `Maximum ${BULK_MAX_RECEIPTS} receipts per bulk.`),
  source: z.enum(['TRANSACTION', 'BILLING']).default('TRANSACTION'),
  // Required only when source = BILLING.
  billingPackageCode: z.enum(BILLING_PACKAGE_CODES).optional(),
  billingExpectedAmountMinor: z
    .string()
    .regex(/^\d+$/, 'billingExpectedAmountMinor must be decimal digits')
    .refine((v) => v !== '0', 'billingExpectedAmountMinor must be at least 1')
    .optional(),
});

export type BulkVerificationSubmitDto = z.infer<
  typeof BulkVerificationSubmitDtoSchema
>;

export interface BulkVerificationSubmittedResponseDto {
  bulkId: string;
  total: number;
  status: 'PENDING';
  createdAt: string;
  credits: {
    balance: string;
    unlimited: boolean;
    lowBalance: boolean;
  };
}
