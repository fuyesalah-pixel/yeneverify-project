// ============================================================
// Yene Verify — Reset PIN via Google DTO (forgot PIN flow)
// ============================================================

import { z } from 'zod';

export const ResetPinGoogleDtoSchema = z.object({
  googleIdToken: z.string().min(1, 'Google ID token is required'),
  phone: z
    .string()
    .min(1, 'Phone is required')
    .regex(/^\+251[0-9]{9}$/, 'Phone must be a valid Ethiopian number (+251 format)'),
  newPin: z
    .string()
    .min(4, 'PIN must be at least 4 digits')
    .max(6, 'PIN must be at most 6 digits')
    .regex(/^\d+$/, 'PIN must contain only digits'),
});

export type ResetPinGoogleDto = z.infer<typeof ResetPinGoogleDtoSchema>;
