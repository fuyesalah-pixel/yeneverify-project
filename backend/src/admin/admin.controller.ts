// ============================================================
// Yene Verify — Admin Controller
// POST /api/v1/admin/auth/google/login
// GET  /api/v1/admin/health
// GET  /api/v1/admin/users
// GET  /api/v1/admin/users/:id
// PATCH /api/v1/admin/users/:id/status
// PATCH /api/v1/admin/users/:id/role
// POST /api/v1/admin/users/:id/credits
// POST /api/v1/admin/users/:id/pin/reset
// POST /api/v1/admin/users/:id/devices/:deviceId/revoke
// GET  /api/v1/admin/merchants
// GET  /api/v1/admin/credits/overview
// GET  /api/v1/admin/credits/merchants
// POST /api/v1/admin/credits/adjustments
// POST /api/v1/admin/notifications/send
// GET  /api/v1/admin/notifications/audience
// GET  /api/v1/admin/notifications/history
// GET  /api/v1/admin/notifications/history/:id
// GET  /api/v1/admin/verifications/review-queue
// GET  /api/v1/admin/verifications/:id
// GET  /api/v1/admin/verifications/:id/receipt
// POST /api/v1/admin/verifications/:id/review
// POST /api/v1/admin/verify-manual
// GET  /api/v1/admin/fraud/duplicates
// GET  /api/v1/admin/fraud/duplicates/:fingerprint
// POST /api/v1/admin/fraud/duplicates/:fingerprint/block
// GET  /api/v1/admin/subscriptions/overview
// GET  /api/v1/admin/payments/control
// GET  /api/v1/admin/payments/control/:merchantId
// POST /api/v1/admin/verifications/find-by-reference
// GET  /api/v1/admin/audit
// GET  /api/v1/admin/dashboard/overview
// GET  /api/v1/admin/system/adapters
// GET  /api/v1/admin/config/flags
// PATCH /api/v1/admin/config/flags
// GET  /api/v1/admin/config/payments
// PATCH /api/v1/admin/config/payments
// GET  /api/v1/admin/waitlist
// DELETE /api/v1/admin/waitlist/:id
// GET  /api/v1/admin/messages
// GET  /api/v1/admin/messages/:id
// PATCH /api/v1/admin/messages/:id
// DELETE /api/v1/admin/messages/:id
// ============================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Ip,
  Req,
  Res,
  Query,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { Public } from '../common/decorators/public.decorator';
import { SkipOnboarding } from '../common/decorators/skip-onboarding.decorator';
import { SkipTenant } from '../common/decorators/skip-tenant.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthUser } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AdminOnly } from '../common/decorators/admin-only.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { PLATFORM_FLAG_KEYS } from '../platform-config/platform-config.service';
import { AdminService } from './admin.service';
import { ManualVerifyService } from './manual-verify.service';

const GoogleIdTokenDtoSchema = z.object({
  idToken: z.string().min(1, 'ID token is required.'),
});
type GoogleIdTokenDto = z.infer<typeof GoogleIdTokenDtoSchema>;

const ListUsersDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
  role: z.enum(['ADMIN', 'MERCHANT', 'SUB_MERCHANT']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'BANNED', 'DELETED']).optional(),
  package: z.enum(['FREE', 'PREMIUM', 'BUSINESS', 'BUSINESS_PRO', 'API']).optional(),
  search: z.string().optional(),
});
type ListUsersDto = z.infer<typeof ListUsersDtoSchema>;

const ListMerchantsDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(10),
  search: z.string().optional(),
});
type ListMerchantsDto = z.infer<typeof ListMerchantsDtoSchema>;

const SetUserStatusDtoSchema = z.object({
  action: z.enum(['SUSPEND', 'BAN', 'REACTIVATE']),
  reason: z.string().max(500).optional(),
});
type SetUserStatusDto = z.infer<typeof SetUserStatusDtoSchema>;

const ChangeUserRoleDtoSchema = z.object({
  role: z.enum(['MERCHANT', 'SUB_MERCHANT']),
  reason: z.string().max(500).optional(),
});
type ChangeUserRoleDto = z.infer<typeof ChangeUserRoleDtoSchema>;

const ListAgentsDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
  search: z.string().optional(),
});
type ListAgentsDto = z.infer<typeof ListAgentsDtoSchema>;

const CreateAgentDtoSchema = z.object({
  name: z.string().trim().min(1).max(120),
  code: z.string().trim().min(2).max(30),
  phone: z.string().trim().max(30).optional(),
  email: z.string().trim().email().max(255).optional(),
  notes: z.string().trim().max(500).optional(),
  isActive: z.boolean().optional(),
});
type CreateAgentDto = z.infer<typeof CreateAgentDtoSchema>;

const UpdateAgentDtoSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  code: z.string().trim().min(2).max(30).optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  email: z.string().trim().email().max(255).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().optional(),
});
type UpdateAgentDto = z.infer<typeof UpdateAgentDtoSchema>;

const UserCreditsDtoSchema = z.object({
  // Signed like the merchant adjustment: positive grants, negative removes.
  amount: z.coerce.number().int().min(-1_000_000).max(1_000_000).refine((n) => n !== 0, {
    message: 'Amount cannot be zero.',
  }),
  reason: z.string().trim().min(3, 'A reason of at least 3 characters is required.').max(500),
});
type UserCreditsDto = z.infer<typeof UserCreditsDtoSchema>;

const ListWaitlistDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(25),
  search: z.string().trim().max(200).optional(),
  source: z.string().trim().max(60).optional(),
});
type ListWaitlistDto = z.infer<typeof ListWaitlistDtoSchema>;

const CONTACT_MESSAGE_STATUSES = ['NEW', 'READ', 'ARCHIVED'] as const;

const ListMessagesDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(25),
  search: z.string().trim().max(200).optional(),
  status: z.enum(CONTACT_MESSAGE_STATUSES).optional(),
});
type ListMessagesDto = z.infer<typeof ListMessagesDtoSchema>;

const UpdateMessageDtoSchema = z.object({
  status: z.enum(CONTACT_MESSAGE_STATUSES),
});
type UpdateMessageDto = z.infer<typeof UpdateMessageDtoSchema>;

const CreditMerchantsDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(20),
  search: z.string().optional(),
});
type CreditMerchantsDto = z.infer<typeof CreditMerchantsDtoSchema>;

const AdjustCreditsDtoSchema = z.object({
  merchantId: z.string().uuid('merchantId must be a UUID.'),
  // Signed: positive adds credits, negative removes them. Bounded so a
  // mistyped amount cannot mint or drain an implausible quantity at once.
  amount: z.coerce.number().int().min(-1_000_000).max(1_000_000).refine((n) => n !== 0, {
    message: 'Amount cannot be zero.',
  }),
  reason: z.string().trim().min(3, 'A reason of at least 3 characters is required.').max(500),
});
type AdjustCreditsDto = z.infer<typeof AdjustCreditsDtoSchema>;

const SendNotificationDtoSchema = z
  .object({
    targetType: z.enum(['ALL', 'ROLE', 'USER']),
    role: z.enum(['MERCHANT', 'SUB_MERCHANT']).optional(),
    userId: z.string().uuid('userId must be a UUID.').optional(),
    title: z.string().trim().min(3, 'A title of at least 3 characters is required.').max(120),
    body: z.string().trim().min(3, 'A message of at least 3 characters is required.').max(1000),
    type: z.enum(['info', 'warning', 'system']),
  })
  .superRefine((value, ctx) => {
    if (value.targetType === 'ROLE' && !value.role) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['role'],
        message: 'A role is required when targeting a role.',
      });
    }
    if (value.targetType === 'USER' && !value.userId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['userId'],
        message: 'A user is required when targeting an individual.',
      });
    }
  });
type SendNotificationDto = z.infer<typeof SendNotificationDtoSchema>;

const NotificationHistoryDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(20),
});
type NotificationHistoryDto = z.infer<typeof NotificationHistoryDtoSchema>;

const ReviewQueueDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(20),
  search: z.string().optional(),
});
type ReviewQueueDto = z.infer<typeof ReviewQueueDtoSchema>;

const ReviewDecisionDtoSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT']),
  note: z
    .string()
    .trim()
    .min(3, 'A note of at least 3 characters is required for every review decision.')
    .max(500),
});
type ReviewDecisionDto = z.infer<typeof ReviewDecisionDtoSchema>;

const MANUAL_VERIFY_BANK_CODES = [
  'CBE',
  'TELEBIRR',
  'AWASH',
  'DASHEN',
  'ABYSSINIA',
  'MPESA',
  'ZEMEN',
] as const;

const ManualVerifyDtoSchema = z.object({
  reference: z
    .string()
    .trim()
    .min(4, 'A reference of at least 4 characters is required.')
    .max(40, 'That reference is too long.'),
  bankCode: z.enum(MANUAL_VERIFY_BANK_CODES),
  // Optional link to the uploaded/reported verification this check explains.
  verificationId: z.string().uuid('verificationId must be a UUID.').optional(),
  // CBE last 8, Abyssinia last 5, Awash account number.
  accountSuffix: z
    .string()
    .trim()
    .regex(/^[0-9]{4,17}$/, 'Account digits must be 4–17 numbers.')
    .optional(),
});
type ManualVerifyDto = z.infer<typeof ManualVerifyDtoSchema>;

const PaymentControlDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(20),
  search: z.string().optional(),
  status: z.enum(['ACTIVE', 'EXPIRED', 'PENDING_PAYMENT', 'CANCELLED', 'FREE']).optional(),
});
type PaymentControlDto = z.infer<typeof PaymentControlDtoSchema>;

const FindByReferenceDtoSchema = z.object({
  reference: z.string().trim().min(4, 'Reference must be at least 4 characters.').max(40),
  bankCode: z.enum(MANUAL_VERIFY_BANK_CODES).optional(),
});
type FindByReferenceDto = z.infer<typeof FindByReferenceDtoSchema>;

const DuplicatesDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(20),
  search: z.string().optional(),
});
type DuplicatesDto = z.infer<typeof DuplicatesDtoSchema>;

const AuditLogsDtoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(25),
  search: z.string().optional(),
});
type AuditLogsDto = z.infer<typeof AuditLogsDtoSchema>;

const FINGERPRINT_PATTERN = /^[0-9a-f]{64}$/i;

const UpdateFlagDtoSchema = z.object({
  key: z.string().min(1, 'Flag key is required.'),
  enabled: z.boolean(),
});
type UpdateFlagDto = z.infer<typeof UpdateFlagDtoSchema>;

const UpdatePaymentsDtoSchema = z.object({
  accountName: z.string().trim().min(1, 'Account name is required.').max(120),
  cbeAccountNumber: z
    .string()
    .trim()
    .min(6, 'CBE account number is too short.')
    .max(32)
    .regex(/^[0-9]+$/, 'CBE account number must be digits only.'),
  telebirrPhoneNumber: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{9,15}$/, 'Telebirr number must be a phone number (9–15 digits).'),
  instructionsNote: z.string().trim().max(500).default(''),
});
type UpdatePaymentsDto = z.infer<typeof UpdatePaymentsDtoSchema>;

const AppPlatformVersionPolicySchema = z.object({
  latestVersion: z.string().trim().min(1).max(32),
  minSupportedVersion: z.string().trim().min(1).max(32),
  latestBuildNumber: z.coerce.number().int().min(0).max(1000000),
  minSupportedBuildNumber: z.coerce.number().int().min(0).max(1000000),
  updateUrl: z.string().trim().max(500).default(''),
  releaseNotes: z.string().trim().max(2000).default(''),
  releaseNotesAm: z.string().trim().max(2000).default(''),
  updateMode: z.enum(['force', 'optional', 'useful']),
  enabled: z.boolean().default(true),
});

const UpdateAppVersionPolicyDtoSchema = z.object({
  android: AppPlatformVersionPolicySchema,
  ios: AppPlatformVersionPolicySchema,
});
type UpdateAppVersionPolicyDto = z.infer<typeof UpdateAppVersionPolicyDtoSchema>;

function parseFingerprint(value: string): string {
  if (!FINGERPRINT_PATTERN.test(value)) {
    throw new BadRequestException('fingerprint must be a 64-character hex digest.');
  }
  return value.toLowerCase();
}

@ApiTags('Admin')
@Controller({ path: 'admin', version: '1' })
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly manualVerify: ManualVerifyService,
  ) {}

  /**
   * Admin Google Sign-In. Verifies the ID token, checks the email allowlist,
   * creates/links the admin user, and issues session tokens.
   */
  @Public()
  @SkipOnboarding()
  @SkipTenant()
  @Post('auth/google/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin Google Sign-In (email allowlist enforced)' })
  @ApiResponse({ status: 200, description: 'Admin tokens issued' })
  @ApiResponse({ status: 401, description: 'Invalid token or not authorized' })
  @ApiResponse({ status: 403, description: 'Forbidden — not an admin email' })
  async adminGoogleLogin(
    @Body(new ZodValidationPipe(GoogleIdTokenDtoSchema)) dto: GoogleIdTokenDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.googleLogin({
      idToken: dto.idToken,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /**
   * System health check (admin only).
   */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('health')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'System health check' })
  @ApiResponse({ status: 200, description: 'Health status' })
  async getHealth() {
    return this.admin.getHealth();
  }

  /**
   * List users with filters and pagination (admin only).
   */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('users')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'List users (admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated user list' })
  async getUsers(@Query(new ZodValidationPipe(ListUsersDtoSchema)) dto: ListUsersDto) {
    return this.admin.getUsers(dto);
  }

  /**
   * One user with tenant, subscription, credit position and recent activity.
   */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('users/:id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'User detail (admin only)' })
  @ApiResponse({ status: 200, description: 'User profile, subscription, credits, activity' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUser(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.admin.getUserDetail(id);
  }

  /** Suspend, ban, or reactivate a user (and their merchant). */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Patch('users/:id/status')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Change user status (admin only)' })
  @ApiResponse({ status: 200, description: 'Status updated' })
  @ApiResponse({ status: 403, description: 'Admin accounts cannot be changed here' })
  async setUserStatus(
    @CurrentUser() admin: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ZodValidationPipe(SetUserStatusDtoSchema)) dto: SetUserStatusDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.setUserStatus({
      userId: id,
      action: dto.action,
      reason: dto.reason,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /** Change a user's role between merchant and sub-merchant. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Patch('users/:id/role')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Change user role (admin only)' })
  @ApiResponse({ status: 200, description: 'Role updated' })
  @ApiResponse({ status: 400, description: 'Missing merchant or sub-merchant membership' })
  @ApiResponse({ status: 403, description: 'Admin roles are managed separately' })
  async changeUserRole(
    @CurrentUser() admin: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ZodValidationPipe(ChangeUserRoleDtoSchema)) dto: ChangeUserRoleDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.changeUserRole({
      userId: id,
      role: dto.role,
      reason: dto.reason,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /**
   * Adjust credits for the merchant behind a user (owner or sub-merchant).
   * Same signed ledger write as POST /credits/adjustments.
   */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('users/:id/credits')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Adjust a user merchant credits (admin only)' })
  @ApiResponse({ status: 200, description: 'Adjustment written to the ledger and audited' })
  @ApiResponse({ status: 400, description: 'Zero amount, missing reason, or no merchant account' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async adjustUserCredits(
    @CurrentUser() admin: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ZodValidationPipe(UserCreditsDtoSchema)) dto: UserCreditsDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.adjustUserCredits({
      userId: id,
      amount: BigInt(dto.amount),
      reason: dto.reason,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /** Clear a user's PIN and revoke their sessions. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('users/:id/pin/reset')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Reset a user PIN (admin only)' })
  @ApiResponse({ status: 200, description: 'PIN cleared, sessions revoked' })
  async resetUserPin(
    @CurrentUser() admin: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.resetUserPin({
      userId: id,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /** Revoke one trusted device. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('users/:id/devices/:deviceId/revoke')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Revoke a user device (admin only)' })
  @ApiResponse({ status: 200, description: 'Device revoked' })
  @ApiResponse({ status: 404, description: 'Device not found for this user' })
  async revokeUserDevice(
    @CurrentUser() admin: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('deviceId', new ParseUUIDPipe()) deviceId: string,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.revokeUserDevice({
      userId: id,
      deviceId,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /** Merchant lookup used by the manual credit adjustment flow. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('merchants')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Search merchants (admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated merchant list' })
  async getMerchants(@Query(new ZodValidationPipe(ListMerchantsDtoSchema)) dto: ListMerchantsDto) {
    return this.admin.listMerchants(dto);
  }

  // --- Referral Agents (admin only) ---
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('agents')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'List referral agents (admin only)' })
  async listAgents(@Query(new ZodValidationPipe(ListAgentsDtoSchema)) query: ListAgentsDto) {
    return this.admin.listAgents(query);
  }

  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('agents')
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a referral agent (admin only)' })
  async createAgent(
    @Body(new ZodValidationPipe(CreateAgentDtoSchema)) dto: CreateAgentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.admin.createAgent(dto, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Patch('agents/:id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update a referral agent (admin only)' })
  async updateAgent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(UpdateAgentDtoSchema)) dto: UpdateAgentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.admin.updateAgent(id, dto, user.id);
  }

  /** Platform credit totals, 30-day series, top consumers, low balances. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('credits/overview')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Credits overview (admin only)' })
  @ApiResponse({ status: 200, description: 'Credit dashboard data' })
  async getCreditsOverview() {
    return this.admin.getCreditsOverview();
  }

  /** Per-merchant credit usage: balance, 30-day consumption, last top-up. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('credits/merchants')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Per-merchant credit usage (admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated merchant credit usage' })
  async getCreditMerchants(
    @Query(new ZodValidationPipe(CreditMerchantsDtoSchema)) dto: CreditMerchantsDto,
  ) {
    return this.admin.getMerchantCreditStats(dto);
  }

  /** Manual credit adjustment (positive adds, negative removes). */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('credits/adjustments')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Adjust merchant credits (admin only)' })
  @ApiResponse({ status: 200, description: 'Adjustment written to the ledger and audited' })
  @ApiResponse({ status: 400, description: 'Zero amount or missing reason' })
  @ApiResponse({ status: 404, description: 'Merchant not found' })
  async adjustCredits(
    @CurrentUser() admin: AuthUser,
    @Body(new ZodValidationPipe(AdjustCreditsDtoSchema)) dto: AdjustCreditsDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.adjustCredits({
      merchantId: dto.merchantId,
      amount: BigInt(dto.amount),
      reason: dto.reason,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  // ── Broadcast notifications ─────────────────────────────────────────────

  /** Recipient counts for the compose form's target selector. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('notifications/audience')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Broadcast audience counts (admin only)' })
  @ApiResponse({ status: 200, description: 'Active recipients by target' })
  async getNotificationAudience() {
    return this.admin.getNotificationAudience();
  }

  /** Send one notification to all merchants, a role, or one user. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('notifications/send')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Send a broadcast notification (admin only)' })
  @ApiResponse({ status: 200, description: 'Campaign written and fanned out' })
  @ApiResponse({ status: 400, description: 'Invalid target or no matching recipients' })
  @ApiResponse({ status: 404, description: 'Target user not found' })
  async sendNotification(
    @CurrentUser() admin: AuthUser,
    @Body(new ZodValidationPipe(SendNotificationDtoSchema)) dto: SendNotificationDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.sendNotification({
      targetType: dto.targetType,
      role: dto.role,
      userId: dto.userId,
      title: dto.title,
      body: dto.body,
      type: dto.type,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /** Campaign history with live delivery counts. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('notifications/history')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Broadcast history (admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated campaign history' })
  async getNotificationHistory(
    @Query(new ZodValidationPipe(NotificationHistoryDtoSchema)) dto: NotificationHistoryDto,
  ) {
    return this.admin.getNotificationHistory(dto);
  }

  /** One campaign with its per-recipient delivery breakdown. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('notifications/history/:id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Broadcast detail and delivery stats (admin only)' })
  @ApiResponse({ status: 200, description: 'Campaign and recipient delivery rows' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  async getNotificationDetail(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.admin.getNotificationDetail(id);
  }

  // ── Review queue ────────────────────────────────────────────────────────

  /** NEEDS_REVIEW transaction verifications awaiting an admin decision. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('verifications/review-queue')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Verification review queue (admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated NEEDS_REVIEW verifications' })
  async getReviewQueue(
    @Query(new ZodValidationPipe(ReviewQueueDtoSchema)) dto: ReviewQueueDto,
  ) {
    return this.admin.getReviewQueue(dto);
  }

  /** Full evidence for one verification: OCR text, adapter result, receipt. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('verifications/:id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Verification review detail (admin only)' })
  @ApiResponse({ status: 200, description: 'Verification, receipt metadata, OCR and adapter output' })
  @ApiResponse({ status: 404, description: 'Verification not found' })
  async getReviewDetail(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.admin.getReviewDetail(id);
  }

  /**
   * Receipt image bytes. Binary response — uses @Res() directly so the
   * global { success, data } envelope never wraps the stream.
   */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('verifications/:id/receipt')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Receipt image for a verification (admin only)' })
  @ApiResponse({ status: 200, description: 'Receipt image bytes' })
  @ApiResponse({ status: 404, description: 'No stored receipt image' })
  async getReceipt(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Res() res: Response,
  ): Promise<void> {
    const { body, mimeType } = await this.admin.getVerificationReceipt(id);
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Length', String(body.byteLength));
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('Content-Disposition', 'inline');
    res.end(body);
  }

  /** Approve as VERIFIED or reject as FAKE. A note is always required. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('verifications/:id/review')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Resolve a verification review (admin only)' })
  @ApiResponse({ status: 200, description: 'Verification resolved and audited' })
  @ApiResponse({ status: 400, description: 'Billing verification or missing note' })
  @ApiResponse({ status: 409, description: 'Verification is no longer in the review queue' })
  async reviewVerification(
    @CurrentUser() admin: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ZodValidationPipe(ReviewDecisionDtoSchema)) dto: ReviewDecisionDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.reviewVerification({
      verificationId: id,
      decision: dto.decision,
      note: dto.note,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /**
   * Verify a reference the admin typed (or pasted from a reported receipt)
   * through the live bank adapters — OCR is skipped, everything else in the
   * pipeline is not. Returns the verdict plus any linked receipt and OCR text.
   */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('verify-manual')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Manual reference verification (admin only)' })
  @ApiResponse({ status: 200, description: 'Adapter verdict with linked receipt and OCR text' })
  @ApiResponse({ status: 400, description: 'Invalid reference, bank code or account digits' })
  @ApiResponse({ status: 404, description: 'Linked verification not found' })
  async verifyManual(
    @CurrentUser() admin: AuthUser,
    @Body(new ZodValidationPipe(ManualVerifyDtoSchema)) dto: ManualVerifyDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.manualVerify.verify({
      reference: dto.reference,
      bankCode: dto.bankCode,
      verificationId: dto.verificationId,
      accountSuffix: dto.accountSuffix,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  // ── Fraud & duplicates ──────────────────────────────────────────────────

  /** Receipts reused across verifications, with suspicious-pattern flags. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('fraud/duplicates')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Duplicate receipt fingerprints (admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated duplicate fingerprints' })
  async getFraudDuplicates(
    @Query(new ZodValidationPipe(DuplicatesDtoSchema)) dto: DuplicatesDto,
  ) {
    return this.admin.getFraudDuplicates(dto);
  }

  /** Every verification that used one fingerprint, oldest first. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('fraud/duplicates/:fingerprint')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Duplicate fingerprint detail (admin only)' })
  @ApiResponse({ status: 200, description: 'Fingerprint row and its verifications' })
  @ApiResponse({ status: 404, description: 'Fingerprint not found' })
  async getFraudDuplicateDetail(@Param('fingerprint') fingerprint: string) {
    return this.admin.getFraudDuplicateDetail(parseFingerprint(fingerprint));
  }

  /** Block a fingerprint so future verifications are rejected as FAKE. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('fraud/duplicates/:fingerprint/block')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Block a duplicate fingerprint (admin only)' })
  @ApiResponse({ status: 200, description: 'Fingerprint blocked and audited' })
  @ApiResponse({ status: 404, description: 'Fingerprint not found' })
  async blockFingerprint(
    @CurrentUser() admin: AuthUser,
    @Param('fingerprint') fingerprint: string,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.blockFingerprint(parseFingerprint(fingerprint), {
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  // ── Subscriptions ───────────────────────────────────────────────────────

  /** Active subscriptions by plan, MRR, churn and a 30-day growth series. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('subscriptions/overview')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Subscriptions overview (admin only)' })
  @ApiResponse({ status: 200, description: 'Plan mix, MRR, churn, growth and active list' })
  async getSubscriptionsOverview() {
    return this.admin.getSubscriptionsOverview();
  }

  // ── Payment Control ─────────────────────────────────────────────────────

  /** Merchant payment & subscription control: package, days left, credits, screenshot. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('payments/control')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Payment control list (admin only)' })
  @ApiResponse({ status: 200, description: 'Merchant subscriptions, credits and payment screenshots' })
  async getPaymentControl(@Query(new ZodValidationPipe(PaymentControlDtoSchema)) dto: PaymentControlDto) {
    return this.admin.getPaymentControl(dto);
  }

  /** Detail for one merchant: subscription history, payment screenshots, credit ledger. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('payments/control/:merchantId')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Payment control detail for one merchant (admin only)' })
  @ApiResponse({ status: 200, description: 'Merchant subscription and payment history' })
  @ApiResponse({ status: 404, description: 'Merchant not found' })
  async getPaymentControlDetail(@Param('merchantId', new ParseUUIDPipe()) merchantId: string) {
    return this.admin.getPaymentControlDetail(merchantId);
  }

  /** Find receipt images and duplicate info by reference number. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post('verifications/find-by-reference')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Find receipt image and duplicate info by reference (admin only)' })
  @ApiResponse({ status: 200, description: 'Matching verifications with receipt and duplicate status' })
  async findByReference(
    @Body(new ZodValidationPipe(FindByReferenceDtoSchema)) dto: FindByReferenceDto,
  ) {
    return this.admin.findVerificationsByReference(dto);
  }

  // ── Audit log ───────────────────────────────────────────────────────────

  /** Append-only admin action trail. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('audit')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Admin audit log (admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated ADMIN audit entries' })
  async getAuditLogs(@Query(new ZodValidationPipe(AuditLogsDtoSchema)) dto: AuditLogsDto) {
    return this.admin.getAuditLogs(dto);
  }

  // ── Dashboard ───────────────────────────────────────────────────────────

  /** KPIs, 7-day verification volume, operational alerts, recent activity. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('dashboard/overview')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Dashboard overview (admin only)' })
  @ApiResponse({ status: 200, description: 'Counts, volume series, alerts and recent activity' })
  async getDashboardOverview() {
    return this.admin.getDashboardOverview();
  }

  // ── System ──────────────────────────────────────────────────────────────

  /** Bank adapter list with mock/real status derived from the environment. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('system/adapters')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Bank adapter configuration (admin only)' })
  @ApiResponse({ status: 200, description: 'Seven adapters with mode and configuration detail' })
  getSystemAdapters() {
    return this.admin.getSystemAdapters();
  }

  // ── Public website leads ────────────────────────────────────────────────

  /** Launch waitlist sign-ups collected by the public site. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('waitlist')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Public site waitlist leads (admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated leads with totals by period and source' })
  async getWaitlist(@Query(new ZodValidationPipe(ListWaitlistDtoSchema)) dto: ListWaitlistDto) {
    return this.admin.getWaitlist(dto);
  }

  /** Remove a waitlist lead (spam or duplicate cleanup). Writes an ADMIN audit entry. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Delete('waitlist/:id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Remove a waitlist lead (admin only)' })
  @ApiResponse({ status: 200, description: 'Lead removed' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  async removeWaitlistLead(
    @CurrentUser() admin: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.removeWaitlistLead({
      id,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  // ── Public website messages ─────────────────────────────────────────────

  /** Enquiries from the public contact form, newest first, with inbox totals. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('messages')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Contact form messages (admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated messages with unread, weekly and archived totals' })
  async getMessages(@Query(new ZodValidationPipe(ListMessagesDtoSchema)) dto: ListMessagesDto) {
    return this.admin.getContactMessages(dto);
  }

  /** One contact message in full. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('messages/:id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Contact message detail (admin only)' })
  @ApiResponse({ status: 200, description: 'Message body and sender details' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  async getMessage(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.admin.getContactMessage(id);
  }

  /** Move a message between unread, read and archived. Writes an ADMIN audit entry. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Patch('messages/:id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update a contact message status (admin only)' })
  @ApiResponse({ status: 200, description: 'Status updated and audited' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  async updateMessage(
    @CurrentUser() admin: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ZodValidationPipe(UpdateMessageDtoSchema)) dto: UpdateMessageDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.updateContactMessage({
      id,
      status: dto.status,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /** Delete a contact message. The audit entry never stores the body. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Delete('messages/:id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Delete a contact message (admin only)' })
  @ApiResponse({ status: 200, description: 'Message deleted and audited' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  async deleteMessage(
    @CurrentUser() admin: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.deleteContactMessage({
      id,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  // ── Platform config ─────────────────────────────────────────────────────

  /** Feature flags with their effective DB value and env default. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('config/flags')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Feature flags (admin only)' })
  @ApiResponse({ status: 200, description: 'Flag list with effective values' })
  async getConfigFlags() {
    return this.admin.getConfigFlags();
  }

  /** Toggle a feature flag. Writes an ADMIN audit entry. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Patch('config/flags')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update a feature flag (admin only)' })
  @ApiResponse({ status: 200, description: 'Updated flag and audit entry' })
  @ApiResponse({ status: 400, description: 'Unknown flag key' })
  async updateConfigFlag(
    @CurrentUser() admin: AuthUser,
    @Body(new ZodValidationPipe(UpdateFlagDtoSchema)) dto: UpdateFlagDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    if (!PLATFORM_FLAG_KEYS.includes(dto.key)) {
      throw new BadRequestException(`Unknown feature flag: ${dto.key}`);
    }
    return this.admin.updateConfigFlag({
      key: dto.key,
      enabled: dto.enabled,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /** Payment instructions merchants see during billing. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('config/payments')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Payment instructions (admin only)' })
  @ApiResponse({ status: 200, description: 'CBE and Telebirr destinations plus note' })
  async getConfigPayments() {
    return this.admin.getConfigPayments();
  }

  /** Replace payment instructions. Writes an ADMIN audit entry. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Patch('config/payments')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update payment instructions (admin only)' })
  @ApiResponse({ status: 200, description: 'Saved payment instructions and audit entry' })
  async updateConfigPayments(
    @CurrentUser() admin: AuthUser,
    @Body(new ZodValidationPipe(UpdatePaymentsDtoSchema)) dto: UpdatePaymentsDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.updateConfigPayments({
      payment: dto,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }

  /** Mobile app version/update policy (admin only). */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get('config/app-version')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Mobile app version policy (admin only)' })
  @ApiResponse({ status: 200, description: 'Per-platform version policy' })
  async getAppVersionPolicy() {
    return this.admin.getAppVersionPolicy();
  }

  /** Update mobile app version/update policy. Writes an ADMIN audit entry. */
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Patch('config/app-version')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update mobile app version policy (admin only)' })
  @ApiResponse({ status: 200, description: 'Saved version policy and audit entry' })
  async updateAppVersionPolicy(
    @CurrentUser() admin: AuthUser,
    @Body(new ZodValidationPipe(UpdateAppVersionPolicyDtoSchema)) dto: UpdateAppVersionPolicyDto,
    @Ip() ip: string,
    @Req() req: Request,
  ) {
    return this.admin.updateAppVersionPolicy({
      policy: dto,
      actorUserId: admin.id,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }
}
