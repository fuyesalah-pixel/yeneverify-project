// ============================================================
// Yene Verify — Contact DTO
// POST /api/v1/contact body validation.
// ============================================================

import { z } from 'zod';

export const CreateContactDtoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Please enter your name.')
    .max(120, 'That name is too long.'),
  email: z.string().trim().email('Enter a valid email address.'),
  business: z
    .string()
    .trim()
    .max(160, 'That business name is too long.')
    .optional()
    .transform((value) => (value ? value : undefined)),
  message: z
    .string()
    .trim()
    .min(5, 'Please write a slightly longer message.')
    .max(4000, 'That message is too long.'),
  source: z.string().trim().max(60).optional(),
});

export type CreateContactDto = z.infer<typeof CreateContactDtoSchema>;
