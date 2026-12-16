// ============================================================
// Yene Verify — Forgot PIN controller
// POST /auth/pin/reset-google  (public)
// ============================================================

import { Body, Controller, HttpCode, HttpStatus, Ip, Post, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { Public } from '../common/decorators/public.decorator';
import { SkipOnboarding } from '../common/decorators/skip-onboarding.decorator';
import { SkipTenant } from '../common/decorators/skip-tenant.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { PinResetService } from './pin-reset.service';
import {
  ResetPinGoogleDto,
  ResetPinGoogleDtoSchema,
} from '../auth/pin/dto/reset-pin-google.dto';

@ApiTags('Auth')
@Controller({ path: 'auth/pin', version: '1' })
export class PinResetController {
  constructor(private readonly service: PinResetService) {}

  @Public()
  @SkipOnboarding()
  @SkipTenant()
  @Post('reset-google')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset PIN with Google account + phone (forgot PIN)' })
  @ApiResponse({ status: 200, description: 'PIN reset; all sessions revoked' })
  @ApiResponse({ status: 400, description: 'Google account / phone mismatch or weak PIN' })
  @ApiResponse({ status: 429, description: 'Too many recovery attempts' })
  async resetWithGoogle(
    @Body(new ZodValidationPipe(ResetPinGoogleDtoSchema)) dto: ResetPinGoogleDto,
    @Req() req: Request,
    @Ip() ip: string,
  ) {
    return this.service.resetPinWithGoogle({
      googleIdToken: dto.googleIdToken,
      phone: dto.phone,
      newPin: dto.newPin,
      ip,
      userAgent: req.headers['user-agent'],
    });
  }
}
