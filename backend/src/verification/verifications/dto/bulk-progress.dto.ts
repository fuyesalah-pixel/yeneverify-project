// ============================================================
// Yene Verify — Bulk Progress DTO (13E.4)
// ============================================================

import { z } from 'zod';

export const BulkProgressResponseDtoSchema = z.object({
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
});

export type BulkProgressResponseDto = z.infer<
  typeof BulkProgressResponseDtoSchema
>;
