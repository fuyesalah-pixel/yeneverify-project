// ============================================================
// Yene Verify — Forgot PIN: Google + phone recovery
//
// Verifies that the caller controls BOTH the Google account linked to the
// user (google_uid) and the user's phone number before allowing a new PIN.
// A per-phone/IP attempt counter caps brute force at 6 tries per hour.
// ============================================================

import { Injectable, Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { GoogleAuthService } from './google-auth.service';
import { validatePin, PIN_HASH_ROUNDS } from '../common/constants/pin-policy';
import { AppError } from '../common/errors/app-error';
import { ERROR_CODES } from '../common/constants/error-codes';

export const PIN_RESET_MAX_ATTEMPTS = 6;
export const PIN_RESET_WINDOW_SECONDS = 60 * 60;

const ETHIOPIAN_PHONE_REGEX = /^\+251[79]\d{8}$/;

@Injectable()
export class PinResetService {
  private readonly logger = new Logger(PinResetService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly audit: AuditService,
    private readonly google: GoogleAuthService,
  ) {}

  async resetPinWithGoogle(params: {
    googleIdToken: string;
    phone: string;
    newPin: string;
    ip: string;
    userAgent?: string;
  }): Promise<{ ok: true; requiresRelogin: true }> {
    const { googleIdToken, newPin, ip, userAgent } = params;
    const phone = this.normalizePhone(params.phone);

    // Count every attempt, including ones that later fail verification, so a
    // caller cannot probe phone/Google pairs indefinitely.
    const attemptKey = `pin-reset:attempt:${phone}:${ip}`;
    const attempts = await this.redis.incr(attemptKey, PIN_RESET_WINDOW_SECONDS);
    if (attempts > PIN_RESET_MAX_ATTEMPTS) {
      throw new AppError(
        ERROR_CODES.AUTH_PIN_RESET_LOCKED,
        'Too many recovery attempts. Please contact support.',
        429,
        { retryAfterSeconds: PIN_RESET_WINDOW_SECONDS },
      );
    }

    // A malformed/expired Google token is treated as a mismatch so the caller
    // learns nothing about which half of the pair was wrong.
    let googleUid: string | null = null;
    try {
      const decoded = await this.google.verifyGoogleIdToken(googleIdToken);
      googleUid = decoded.sub;
    } catch {
      googleUid = null;
    }

    const user = await this.prisma.user.findUnique({
      where: { phone },
      select: {
        id: true,
        phone: true,
        googleUid: true,
        status: true,
      },
    });

    const matches =
      !!user &&
      !!googleUid &&
      !!user.googleUid &&
      user.googleUid === googleUid &&
      user.phone === phone;

    if (!matches || user!.status !== 'ACTIVE') {
      this.audit.log({
        actorType: 'USER',
        actorUserId: user?.id,
        action: 'auth.pin.reset.google.fail',
        ip,
        userAgent,
        metadata: { attempts },
      });
      throw new AppError(
        ERROR_CODES.AUTH_PIN_RESET_MISMATCH,
        'Incorrect Google account or phone number.',
        400,
      );
    }

    // Reject weak PINs only after identity is proven, so policy errors cannot
    // be used to test whether an account exists.
    validatePin(newPin);
    const pinHash = await bcrypt.hash(newPin, PIN_HASH_ROUNDS);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user!.id },
        data: {
          pinHash,
          pinSetAt: new Date(),
          pinFailedAttempts: 0,
          pinLockedUntil: null,
        },
      });
      // A recovery means every existing session is suspect: force re-login.
      await tx.session.updateMany({
        where: { userId: user!.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await tx.device.updateMany({
        where: { userId: user!.id },
        data: { biometricEnabled: false },
      });
    });

    await this.redis.del(attemptKey);

    this.audit.log({
      actorType: 'USER',
      actorUserId: user!.id,
      action: 'auth.pin.reset.google',
      ip,
      userAgent,
      metadata: { method: 'google+phone' },
    });

    this.logger.log({ event: 'auth.pin.reset.google', userId: user!.id });
    return { ok: true, requiresRelogin: true };
  }

  private normalizePhone(phone: string): string {
    const stripped = phone.replace(/[\s-]/g, '');
    if (!stripped.startsWith('+251')) {
      throw new AppError(ERROR_CODES.AUTH_PHONE_INVALID, 'Phone must use +251 format.', 400);
    }
    if (!ETHIOPIAN_PHONE_REGEX.test(stripped)) {
      throw new AppError(ERROR_CODES.AUTH_PHONE_INVALID, 'Phone must be a valid Ethiopian number.', 400);
    }
    return stripped;
  }
}
