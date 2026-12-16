// ============================================================
// Yene Verify â€” Google Auth Service
// Verifies Google ID tokens, links/unlinks Google accounts, and issues
// the same session tokens as OTP login. Phone remains the primary identity.
// ============================================================

import { Inject, Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { AppConfigService } from '../config/config.service';
import { PrismaService } from '../prisma/prisma.service';
import { TokenService } from '../auth/tokens/token.service';
import { SessionService } from '../auth/session/session.service';
import { DeviceService } from '../auth/device/device.service';
import { AuditService } from '../audit/audit.service';
import { RedisService } from '../redis/redis.service';
import { DevicePlatform, type User } from '@prisma/client';
import { FIREBASE_ADMIN } from '../common/firebase/firebase-admin.provider';
import { AppError } from '../common/errors/app-error';
import { ERROR_CODES } from '../common/constants/error-codes';
import { InvalidAgentCodeError } from '../auth/errors';
import {
  GoogleAlreadyPairedError,
  GoogleAlreadyLinkedError,
  DeviceLimitPairsError,
  GoogleEmailUnverifiedError,
  GoogleNotLinkedError,
  GoogleTokenInvalidError,
  PhoneAlreadyPairedError,
  PhoneInvalidFormatError,
} from './errors/google-auth.errors';

const RATE_LIMIT_TTL_SECONDS = 60 * 60; // 1 hour
const RATE_LIMIT_MAX = 5;
const ONBOARD_RATE_LIMIT_MAX = 10;

const ETHIOPIAN_PHONE_REGEX = /^\+251[79]\d{8}$/;

export interface GoogleTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface GoogleSessionResult {
  tokens: GoogleTokens;
  user: Pick<
    User,
    'id' | 'fullName' | 'role' | 'status' | 'preferredLanguage' | 'lastLoginAt'
  > & {
    phone: string | null;
    needsPinSetup: boolean;
    needsOnboarding: boolean;
  };
  device: { id: string; fingerprint: string; platform: string };
}

export interface DeviceAccount {
  phoneLast4: string;
  googleEmail: string;
}

@Injectable()
export class GoogleAuthService {
  private readonly logger = new Logger(GoogleAuthService.name);

  constructor(
    private readonly config: AppConfigService,
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly sessionService: SessionService,
    private readonly deviceService: DeviceService,
    private readonly audit: AuditService,
    private readonly redis: RedisService,
    @Inject(FIREBASE_ADMIN) private readonly firebaseAdmin: admin.app.App,
  ) {}

  /**
   * Verify a Google ID token and, if the Google account is linked to a user,
   * issue the same access + refresh tokens as OTP login.
   * No device limit check — used for token refresh inside the app after onboarding.
   */
  async login(dto: {
    idToken: string;
    ip?: string;
    userAgent?: string;
    fingerprint?: string;
    platform?: 'ANDROID' | 'IOS';
  }): Promise<GoogleTokens> {
    const { idToken, ip, userAgent, fingerprint, platform } = dto;

    // Rate limit: 5 per IP per hour
    if (ip) {
      const key = `google-auth:ip:${ip}`;
      const count = await this.redis.incr(key, RATE_LIMIT_TTL_SECONDS);
      if (count > RATE_LIMIT_MAX) {
        throw new AppErrorRateLimited();
      }
    }

    let decoded;
    try {
      decoded = await this.verifyIdToken(idToken);
    } catch (e) {
      process.stderr.write('GOOGLE_AUTH_LOGIN_CATCH: ' + String(e) + '\n');
      this.logger.error('Google ID token verification failed:', e);
      throw new GoogleTokenInvalidError();
    }

    if (!decoded.email_verified) {
      throw new GoogleEmailUnverifiedError();
    }

    const user = await this.prisma.user.findUnique({
      where: { googleUid: decoded.sub },
    });

    if (!user) {
      throw new GoogleNotLinkedError();
    }

    if (user.status === 'BANNED') {
      this.audit.log({
        actorType: 'USER',
        actorUserId: user.id,
        action: 'auth.google.login.fail',
        targetType: 'user',
        targetId: user.id,
        ip,
        userAgent,
        metadata: { reason: 'banned', email: decoded.email },
      });
      throw new AppError(ERROR_CODES.AUTH_ACCOUNT_BANNED, 'This account has been suspended.', 403);
    }

    const device = await this.deviceService.resolveOrCreate(
      user.id,
      fingerprint ?? `google:${ip ?? 'unknown'}`,
      (platform ?? DevicePlatform.ANDROID) as DevicePlatform,
      undefined,
      undefined,
      undefined,
      undefined,
    );

    const { sessionId, rawRefreshToken } = await this.sessionService.createSession(
      user.id,
      device.id,
      ip,
      userAgent,
    );
    const accessToken = this.tokenService.signAccessToken({
      sub: user.id,
      role: user.role,
      merchantId: undefined,
      sid: sessionId,
      did: device.id,
    });

    this.audit.log({
      actorType: 'USER',
      actorUserId: user.id,
      action: 'auth.google.login.success',
      targetType: 'user',
      targetId: user.id,
      ip,
      userAgent,
      metadata: { email: decoded.email, deviceId: device.id },
    });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      expiresIn: this.parseTtl(String(this.config.jwt.accessTtl ?? '15m')) / 1000,
    };
  }

  /**
   * First-time Google signup + optional phone pairing.
   * Public endpoint. Creates or reuses a Google-linked user, optionally pairs
   * a phone, tracks the device, and issues tokens. Idempotent for an already
   * registered Google user so a returning user never gets stuck on onboarding.
   */
  async onboard(dto: {
    idToken: string;
    phone?: string | null;
    fullName: string;
    agentCode?: string;
    device: {
      fingerprint: string;
      platform: 'ANDROID' | 'IOS';
      model?: string;
      osVersion?: string;
      appVersion?: string;
    };
    ip?: string;
    userAgent?: string;
  }): Promise<GoogleSessionResult> {
    const { idToken, device, ip, userAgent } = dto;
    const rawPhone = dto.phone?.trim();
    const normalizedPhone = rawPhone ? this.normalizePhone(rawPhone) : null;

    // Rate limit: 10 per IP per hour
    if (ip) {
      const key = `google-onboard:ip:${ip}`;
      const count = await this.redis.incr(key, RATE_LIMIT_TTL_SECONDS);
      if (count > ONBOARD_RATE_LIMIT_MAX) {
        throw new AppErrorRateLimited();
      }
    }

    let decoded;
    try {
      decoded = await this.verifyIdToken(idToken);
    } catch (e) {
      process.stderr.write('GOOGLE_AUTH_LOGIN_CATCH: ' + String(e) + '\n');
      this.logger.error('Google ID token verification failed:', e);
      throw new GoogleTokenInvalidError();
    }

    if (!decoded.email_verified) {
      throw new GoogleEmailUnverifiedError();
    }

    const resolvedName = (dto.fullName || '').trim() ||
      (decoded.name || '').trim() ||
      (decoded.email ? decoded.email.split('@')[0] : '') ||
      'User';

    // -- Device constraint: max 2 accounts per device fingerprint --
    const existingPairs = await this.prisma.userDevice.findMany({
      where: { deviceFingerprint: device.fingerprint },
      include: { user: { select: { phone: true, phonePairedAt: true } } },
    });

    const userByGoogle = await this.prisma.user.findUnique({
      where: { googleUid: decoded.sub },
    });

    const deviceAlreadyPairedToUser =
      !!userByGoogle && existingPairs.some((p) => p.userId === userByGoogle.id);

    if (existingPairs.length >= 2 && !deviceAlreadyPairedToUser) {
      const existingPhones = existingPairs
        .map((p) => p.user.phone)
        .filter((p): p is string => !!p)
        .map((p) => this.maskPhone(p));
      this.audit.log({
        actorType: 'SYSTEM',
        action: 'auth.google.onboard.device_limit',
        targetType: 'device',
        targetId: device.fingerprint,
        ip,
        userAgent,
        metadata: { existingPhones, googleEmail: decoded.email },
      });
      throw new DeviceLimitPairsError(existingPhones);
    }

    // -- Phone uniqueness: phone already paired to another user --
    let userByPhone = null;
    if (normalizedPhone) {
      userByPhone = await this.prisma.user.findUnique({
        where: { phone: normalizedPhone },
      });
      if (userByPhone && userByPhone.phonePairedAt !== null) {
        // Allow the same user re-onboarding with their own phone.
        if (!userByGoogle || userByPhone.id !== userByGoogle.id) {
          throw new PhoneAlreadyPairedError();
        }
      }
    }

    // -- Google UID uniqueness / idempotent re-onboard --
    // If the Google account already exists, treat this as a sign-in-style
    // onboard (idempotent). This keeps already-registered users out of any
    // blocking "pairing" loop.
    let user;
    if (userByGoogle) {
      if (
        normalizedPhone &&
        userByGoogle.phonePairedAt &&
        userByGoogle.phone !== normalizedPhone
      ) {
        // Google account is already bound to a different phone; do not
        // silently rebind. Treat as already paired.
        throw new GoogleAlreadyPairedError();
      }
      // If a different, unpaired phone record exists, prefer the existing
      // Google user and only attach the phone when it's free or belongs to
      // this same user.
      const canAttachPhone =
        !!normalizedPhone &&
        !userByGoogle.phonePairedAt &&
        (!userByPhone || userByPhone.id === userByGoogle.id);
      const pairingPhone = canAttachPhone
        ? { phone: normalizedPhone, phonePairedAt: new Date() }
        : {};
      user = await this.prisma.user.update({
        where: { id: userByGoogle.id },
        data: {
          ...pairingPhone,
          googleEmail: decoded.email ?? userByGoogle.googleEmail,
          googleLinkedAt: userByGoogle.googleLinkedAt ?? new Date(),
          fullName: resolvedName || userByGoogle.fullName,
        },
      });
    } else if (normalizedPhone && userByPhone) {
      // Phone exists (not paired). If it was already linked to a different
      // Google account, refuse to overwrite that link.
      if (userByPhone.googleUid && userByPhone.googleUid !== decoded.sub) {
        throw new PhoneAlreadyPairedError();
      }
      user = await this.prisma.user.update({
        where: { id: userByPhone.id },
        data: {
          googleUid: decoded.sub,
          googleEmail: decoded.email,
          googleLinkedAt: new Date(),
          phonePairedAt: userByPhone.phonePairedAt ?? new Date(),
          fullName: resolvedName || userByPhone.fullName,
        },
      });
    } else {
      // Brand new user (phone is optional for first-time Google signup).
      let referredByAgentId: string | undefined;
      if (dto.agentCode && dto.agentCode.trim()) {
        const code = dto.agentCode.trim().toUpperCase();
        const agent = await this.prisma.agent.findUnique({ where: { code } });
        if (!agent || !agent.isActive) {
          throw new InvalidAgentCodeError();
        }
        referredByAgentId = agent.id;
      }
      user = await this.prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          phone: normalizedPhone,
          fullName: resolvedName,
          role: 'MERCHANT',
          status: 'ACTIVE',
          phonePairedAt: normalizedPhone ? new Date() : null,
          googleUid: decoded.sub,
          googleEmail: decoded.email,
          googleLinkedAt: new Date(),
          referredByAgentId,
        },
      });
    }

    if (user.status === 'BANNED') {
      this.audit.log({
        actorType: 'USER',
        actorUserId: user.id,
        action: 'auth.google.onboard.fail',
        targetType: 'user',
        targetId: user.id,
        ip,
        userAgent,
        metadata: { reason: 'banned', email: decoded.email },
      });
      throw new AppError(ERROR_CODES.AUTH_ACCOUNT_BANNED, 'This account has been suspended.', 403);
    }

    // -- Create or refresh user-device pairing --
    await this.prisma.userDevice.upsert({
      where: {
        userId_deviceFingerprint: {
          userId: user.id,
          deviceFingerprint: device.fingerprint,
        },
      },
      create: {
        id: crypto.randomUUID(),
        userId: user.id,
        deviceFingerprint: device.fingerprint,
        lastActiveAt: new Date(),
      },
      update: {
        lastActiveAt: new Date(),
      },
    });

    // -- Ensure a Device row exists for session FK --
    const deviceRecord = await this.prisma.device.findFirst({
      where: {
        userId: user.id,
        deviceFingerprint: device.fingerprint,
      },
    });
    let deviceId = deviceRecord?.id;
    if (!deviceId) {
      const created = await this.prisma.device.create({
        data: {
          id: crypto.randomUUID(),
          userId: user.id,
          deviceFingerprint: device.fingerprint,
          platform: device.platform as DevicePlatform,
          model: device.model ?? null,
          osVersion: device.osVersion ?? null,
          appVersion: device.appVersion ?? null,
          lastSeenAt: new Date(),
        },
      });
      deviceId = created.id;
    }

    // -- Issue tokens --
    const { sessionId, rawRefreshToken } = await this.sessionService.createSession(
      user.id,
      deviceId,
      ip,
      userAgent,
    );
    const accessToken = this.tokenService.signAccessToken({
      sub: user.id,
      role: user.role,
      merchantId: undefined,
      sid: sessionId,
      did: deviceId,
    });

    this.audit.log({
      actorType: 'USER',
      actorUserId: user.id,
      action: 'auth.google.onboard.success',
      targetType: 'user',
      targetId: user.id,
      ip,
      userAgent,
      metadata: {
        email: decoded.email,
        phone: user.phone ?? null,
        deviceId,
        deviceFingerprint: device.fingerprint,
      },
    });

    return this.sessionPayload(user, deviceId, device, accessToken, rawRefreshToken);
  }

  /**
   * Returning Google user sign-in.
   * Public endpoint. Checks device limit, issues tokens.
   */
  async signin(dto: {
    idToken: string;
    device: {
      fingerprint: string;
      platform: 'ANDROID' | 'IOS';
      model?: string;
      osVersion?: string;
      appVersion?: string;
    };
    ip?: string;
    userAgent?: string;
  }): Promise<GoogleSessionResult> {
    const { idToken, device, ip, userAgent } = dto;

    // Rate limit: 10 per IP per hour
    if (ip) {
      const key = `google-signin:ip:${ip}`;
      const count = await this.redis.incr(key, RATE_LIMIT_TTL_SECONDS);
      if (count > ONBOARD_RATE_LIMIT_MAX) {
        throw new AppErrorRateLimited();
      }
    }

    let decoded;
    try {
      decoded = await this.verifyIdToken(idToken);
    } catch (e) {
      process.stderr.write('GOOGLE_AUTH_LOGIN_CATCH: ' + String(e) + '\n');
      this.logger.error('Google ID token verification failed:', e);
      throw new GoogleTokenInvalidError();
    }

    if (!decoded.email_verified) {
      throw new GoogleEmailUnverifiedError();
    }

    const user = await this.prisma.user.findUnique({
      where: { googleUid: decoded.sub },
    });
    if (!user) {
      throw new GoogleNotLinkedError();
    }

    if (user.status === 'BANNED') {
      this.audit.log({
        actorType: 'USER',
        actorUserId: user.id,
        action: 'auth.google.signin.fail',
        targetType: 'user',
        targetId: user.id,
        ip,
        userAgent,
        metadata: { reason: 'banned', email: decoded.email },
      });
      throw new AppError(ERROR_CODES.AUTH_ACCOUNT_BANNED, 'This account has been suspended.', 403);
    }

    // ── Device constraint ──
    const existingPair = await this.prisma.userDevice.findUnique({
      where: {
        userId_deviceFingerprint: {
          userId: user.id,
          deviceFingerprint: device.fingerprint,
        },
      },
    });

        if (existingPair) {
      // Device already paired to this user ? update last active
      await this.prisma.userDevice.update({
        where: { id: existingPair.id },
        data: { lastActiveAt: new Date() },
      });
    } else {
      // New device for this user ? check device-level limit
      const devicePairCount = await this.prisma.userDevice.count({
        where: { deviceFingerprint: device.fingerprint },
      });
      if (devicePairCount >= 2) {
        const existingPairs = await this.prisma.userDevice.findMany({
          where: { deviceFingerprint: device.fingerprint },
          include: { user: { select: { phone: true } } },
        });
        const existingPhones = existingPairs
          .map((p) => p.user.phone)
          .filter((p): p is string => !!p)
          .map((p) => this.maskPhone(p));
        this.audit.log({
          actorType: 'SYSTEM',
          action: 'auth.google.signin.device_limit',
          targetType: 'device',
          targetId: device.fingerprint,
          ip,
          userAgent,
          metadata: { existingPhones, googleEmail: decoded.email },
        });
        throw new DeviceLimitPairsError(existingPhones);
      }

      // Create user-device pairing
      await this.prisma.userDevice.create({
        data: {
          id: crypto.randomUUID(),
          userId: user.id,
          deviceFingerprint: device.fingerprint,
          lastActiveAt: new Date(),
        },
      });
    }

    // -- Ensure a Device row exists for session FK (covers legacy pair rows) --
    let deviceRecord = await this.prisma.device.findFirst({
      where: {
        userId: user.id,
        deviceFingerprint: device.fingerprint,
      },
    });
    if (!deviceRecord) {
      deviceRecord = await this.prisma.device.create({
        data: {
          id: crypto.randomUUID(),
          userId: user.id,
          deviceFingerprint: device.fingerprint,
          platform: device.platform as DevicePlatform,
          model: device.model ?? null,
          osVersion: device.osVersion ?? null,
          appVersion: device.appVersion ?? null,
          lastSeenAt: new Date(),
        },
      });
    }
    const deviceId = deviceRecord.id;

    // -- Issue tokens --
const { sessionId, rawRefreshToken } = await this.sessionService.createSession(
      user.id,
      deviceId,
      ip,
      userAgent,
    );
    const accessToken = this.tokenService.signAccessToken({
      sub: user.id,
      role: user.role,
      merchantId: undefined,
      sid: sessionId,
      did: deviceId,
    });

    this.audit.log({
      actorType: 'USER',
      actorUserId: user.id,
      action: 'auth.google.signin.success',
      targetType: 'user',
      targetId: user.id,
      ip,
      userAgent,
      metadata: {
        email: decoded.email,
        deviceId,
        deviceFingerprint: device.fingerprint,
      },
    });

    return this.sessionPayload(user, deviceId, device, accessToken, rawRefreshToken);
  }

  /**
   * Link a Google account to the currently authenticated user.
   * Requires JWT (JwtAuthGuard).
   */
  async link(userId: string, dto: { idToken: string; ip?: string; userAgent?: string }) {
    const { idToken, ip, userAgent } = dto;

    let decoded;
    try {
      decoded = await this.verifyIdToken(idToken);
    } catch (e) {
      process.stderr.write('GOOGLE_AUTH_LOGIN_CATCH: ' + String(e) + '\n');
      this.logger.error('Google ID token verification failed:', e);
      throw new GoogleTokenInvalidError();
    }

    if (!decoded.email_verified) {
      throw new GoogleEmailUnverifiedError();
    }

    // Reject if this Google uid is already linked to a different user.
    const existing = await this.prisma.user.findUnique({
      where: { googleUid: decoded.sub },
    });
    if (existing && existing.id !== userId) {
      throw new GoogleAlreadyLinkedError();
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        googleUid: decoded.sub,
        googleEmail: decoded.email,
        googleLinkedAt: new Date(),
      },
    });

    this.audit.log({
      actorType: 'USER',
      actorUserId: user.id,
      action: 'auth.google.linked',
      targetType: 'user',
      targetId: user.id,
      ip,
      userAgent,
      metadata: { email: decoded.email },
    });

    return { ok: true };
  }

  /**
   * Unlink the Google account from the currently authenticated user.
   * Requires JWT (JwtAuthGuard).
   */
  async unlink(userId: string, dto: { ip?: string; userAgent?: string }) {
    const { ip, userAgent } = dto;

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        googleUid: null,
        googleEmail: null,
        googleLinkedAt: null,
      },
    });

    this.audit.log({
      actorType: 'USER',
      actorUserId: userId,
      action: 'auth.google.unlinked',
      targetType: 'user',
      targetId: userId,
      ip,
      userAgent,
    });

    return { ok: true };
  }

  /**
   * List accounts paired to a device fingerprint (public, pre-sign-in).
   */
  async getDeviceAccounts(deviceFingerprint: string): Promise<{ accounts: DeviceAccount[] }> {
    const pairs = await this.prisma.userDevice.findMany({
      where: { deviceFingerprint },
      include: {
        user: {
          select: { phone: true, googleEmail: true },
        },
      },
      orderBy: { pairedAt: 'desc' },
    });

    const accounts = pairs
      .filter((p) => !!p.user.phone)
      .map((p) => ({
        phoneLast4: this.maskPhone(p.user.phone!),
        googleEmail: p.user.googleEmail ?? '',
      }));

    return { accounts };
  }

  /**
   * Remove a device binding for a specific account (public).
   * Looks up the user by phone's last 4 digits, then deletes the
   * user_devices row matching (deviceFingerprint, userId).
   */
  async signoutDeviceAccount(dto: {
    phoneLast4: string;
    deviceFingerprint: string;
  }): Promise<void> {
    const { phoneLast4, deviceFingerprint } = dto;

    // Find users whose phone ends with the given last-4 digits
    const users = await this.prisma.user.findMany({
      where: {
        phone: { endsWith: phoneLast4 },
        phonePairedAt: { not: null },
      },
      select: { id: true, phone: true },
    });

    const matchingUser = users.find((u) => u.phone?.endsWith(phoneLast4));

    if (!matchingUser) {
      return; // No binding to remove — idempotent
    }

    await this.prisma.userDevice.deleteMany({
      where: {
        userId: matchingUser.id,
        deviceFingerprint,
      },
    });

    this.audit.log({
      actorType: 'USER',
      actorUserId: matchingUser.id,
      action: 'auth.device.unpaired',
      targetType: 'user_device',
      targetId: matchingUser.id,
      metadata: { deviceFingerprint },
    });
  }

  // ── Helpers ──────────────────────────────────────────────────────────────

  /**
   * Public token verification for flows that need the Google identity without
   * issuing a session (e.g. the forgot-PIN recovery check).
   */
  async verifyGoogleIdToken(idToken: string): Promise<{
    sub: string;
    email: string;
    email_verified: boolean;
    name?: string;
  }> {
    return this.verifyIdToken(idToken);
  }

  private normalizePhone(phone: string): string {
    const stripped = phone.replace(/[\s\-]/g, '');
    if (!stripped.startsWith('+251')) {
      throw new PhoneInvalidFormatError();
    }
    if (!ETHIOPIAN_PHONE_REGEX.test(stripped)) {
      throw new PhoneInvalidFormatError();
    }
    return stripped;
  }

  private maskPhone(phone: string): string {
    if (!phone || phone.length < 4) return phone;
    return `+2519****${phone.slice(-4)}`;
  }

  // firebase-admin is the production verifier; injected indirectly through
  // config in production. For unit tests we stub verifyIdToken below.
  private async verifyIdToken(idToken: string): Promise<{
    sub: string;
    email: string;
    email_verified: boolean;
    name?: string;
  }> {
    // Production: firebase-admin.auth(app).verifyIdToken(idToken).
    // Injected default app initialized from GOOGLE_APPLICATION_CREDENTIALS.
    const { getAuth } = await import('firebase-admin/auth');
    try {
      const decoded = await getAuth(this.firebaseAdmin).verifyIdToken(idToken);
      return {
        sub: decoded.uid,
        email: decoded.email ?? '',
        email_verified: !!decoded.email_verified,
        name: (decoded.name as string | undefined) ?? undefined,
      };
    } catch (e) {
      process.stderr.write('FIREBASE_VERIFY_ID_TOKEN_ERROR: ' + String(e) + '\n');
      throw e;
    }
  }

  // Same envelope as POST /auth/verify-otp so the mobile session parser
  // handles Google and OTP logins identically.
  private async sessionPayload(
    user: User,
    deviceId: string,
    device: { fingerprint: string; platform: string },
    accessToken: string,
    refreshToken: string,
  ): Promise<GoogleSessionResult> {
    const [ownedMerchant, subProfile] = await Promise.all([
      this.prisma.merchant.findFirst({
        where: { ownerUserId: user.id },
        select: { id: true },
      }),
      this.prisma.subMerchant.findFirst({
        where: { userId: user.id },
        select: { status: true },
      }),
    ]);
    return {
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: this.parseTtl(String(this.config.jwt.accessTtl ?? '15m')) / 1000,
      },
      user: {
        id: user.id,
        phone: user.phone,
        fullName: user.fullName,
        role: user.role,
        status: user.status,
        preferredLanguage: user.preferredLanguage,
        lastLoginAt: user.lastLoginAt,
        needsPinSetup: !user.pinSetAt,
        needsOnboarding:
          (user.role === 'MERCHANT' && !ownedMerchant?.id) ||
          (user.role === 'SUB_MERCHANT' && subProfile?.status === 'INVITED'),
      },
      device: {
        id: deviceId,
        fingerprint: device.fingerprint,
        platform: device.platform,
      },
    };
  }

  private parseTtl(ttl: string): number {
    const match = ttl.match(/^(\d+)([smhd])$/);
    if (!match) return 15 * 60 * 1000;
    const value = parseInt(match[1], 10);
    const unit = match[2];
    switch (unit) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        return 15 * 60 * 1000;
    }
  }
}

// Inline rate-limit error (kept out of the shared error file to avoid a
// circular import; uses the centralized RATE_LIMITED code).
class AppErrorRateLimited extends AppError {
  constructor() {
    super(ERROR_CODES.RATE_LIMITED, 'Too many Google sign-in attempts. Please try again later.', 429);
  }
}
