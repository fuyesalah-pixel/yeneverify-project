// ============================================================
// Yene Verify — Link Receipt DTO (13E.4)
// ============================================================

import { z } from 'zod';

/**
 * Payload for POST /verifications/:id/receipt.
 * Links an already-uploaded receipt image to a verification created via
 * the text-first path (receiptId = null). Called by the mobile app after
 * verification completes so the receipt image is available in R2 storage.
 */
export const LinkReceiptDtoSchema = z.object({
  receiptId: z.string().uuid('receiptId must be a valid UUID'),
});
export type LinkReceiptDto = z.infer<typeof LinkReceiptDtoSchema>;

export interface LinkReceiptResponseDto {
  verificationId: string;
  receiptId: string;
}
