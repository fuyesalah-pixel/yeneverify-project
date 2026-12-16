// ============================================================
// Yene Verify — Sub-Merchant DTOs
// ============================================================

import { z } from 'zod';

// A team member is identified by their login email (the address they sign
// in with, e.g. their Google account). Phone stays accepted for older app
// builds but is optional.
export const InviteSubMerchantDtoSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Email must be valid')
      .max(254)
      .optional(),
    phone: z
      .string()
      .regex(/^\+251[0-9]{9}$/, 'Phone must be a valid Ethiopian number (+251 format)')
      .optional(),
    name: z.string().max(100).optional(),
    branchLabel: z.string().max(50).optional(),
  })
  .refine((value) => Boolean(value.email || value.phone), {
    message: 'Email is required',
    path: ['email'],
  });

export type InviteSubMerchantDto = z.infer<typeof InviteSubMerchantDtoSchema>;

export const AcceptInviteDtoSchema = z.object({
  token: z.string().min(1, 'Invite token is required'),
});

export type AcceptInviteDto = z.infer<typeof AcceptInviteDtoSchema>;

export const DeclineInviteDtoSchema = z.object({
  token: z.string().min(1, 'Invite token is required'),
});

export type DeclineInviteDto = z.infer<typeof DeclineInviteDtoSchema>;

export const UpdateSubMerchantDtoSchema = z.object({
  branchLabel: z.string().max(50).optional(),
});

export type UpdateSubMerchantDto = z.infer<typeof UpdateSubMerchantDtoSchema>;

export const SubMerchantListQueryDtoSchema = z.object({
  status: z.enum(['INVITED', 'ACTIVE', 'SUSPENDED', 'REMOVED']).optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export type SubMerchantListQueryDto = z.infer<typeof SubMerchantListQueryDtoSchema>;
