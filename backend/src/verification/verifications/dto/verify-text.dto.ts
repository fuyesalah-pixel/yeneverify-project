// ============================================================
// Yene Verify — Text-First Verification DTO (Phase 1)
// ============================================================

import { z } from 'zod';
import { QR_CONTENT_TYPES } from '../../qr/qr-hints';
import { BANK_CODES, BILLING_PACKAGE_CODES } from './create-verification.dto';

/**
 * Payload for POST /verifications/verify-text.
 *
 * Every client-supplied field is a HINT. The bank adapter still performs
 * detection, reference extraction and the final verdict. No receiptId is
 * accepted here: this path deliberately bypasses R2/storage entirely.
 */
export const VerifyTextDtoSchema = z
  .object({
    clientOcrText: z.string().trim().min(1, 'clientOcrText is required').max(20000),
    clientOcrConfidence: z.number().min(0).max(1),
    qrContent: z.string().trim().min(1).max(2048).optional(),
    qrType: z.enum(QR_CONTENT_TYPES).optional(),
    source: z.enum(['TRANSACTION', 'BILLING']).default('TRANSACTION'),
    hintBankCode: z.enum(BANK_CODES).optional(),
    hintReference: z.string().trim().min(1).max(40).optional(),
    // Kept in parity with the image submit contract for BILLING sources.
    billingPackageCode: z.enum(BILLING_PACKAGE_CODES).optional(),
    billingExpectedAmountMinor: z
      .string()
      .regex(/^\d+$/, 'billingExpectedAmountMinor must be decimal digits')
      .refine((v) => v !== '0', 'billingExpectedAmountMinor must be at least 1')
      .optional(),
  })
  .superRefine((dto, ctx) => {
    if ((dto.qrContent === undefined) !== (dto.qrType === undefined)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [dto.qrContent === undefined ? 'qrContent' : 'qrType'],
        message: 'qrContent and qrType must be provided together',
      });
    }
    if (dto.source === 'BILLING') {
      if (!dto.billingPackageCode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['billingPackageCode'],
          message: 'billingPackageCode is required when source=BILLING',
        });
      }
      if (!dto.billingExpectedAmountMinor) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['billingExpectedAmountMinor'],
          message: 'billingExpectedAmountMinor is required when source=BILLING',
        });
      }
    }
  });

export type VerifyTextDto = z.infer<typeof VerifyTextDtoSchema>;
