// ============================================================
// Yene Verify â€” Google Auth Module
// ============================================================

import { Module } from '@nestjs/common';
import { GoogleAuthController } from './google-auth.controller';
import { GoogleAuthService } from './google-auth.service';
import { PinResetController } from './pin-reset.controller';
import { PinResetService } from './pin-reset.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AppConfigModule } from '../config/config.module';
import { RedisModule } from '../redis/redis.module';
import { AuthModule } from '../auth/auth.module';
import { AuditModule } from '../audit/audit.module';
import { firebaseAdminProvider } from '../common/firebase/firebase-admin.provider';

@Module({
  imports: [PrismaModule, AppConfigModule, RedisModule, AuthModule, AuditModule],
  providers: [firebaseAdminProvider, GoogleAuthService, PinResetService],
  controllers: [GoogleAuthController, PinResetController],
})
export class GoogleAuthModule {}
