// ============================================================
// Yene Verify — Bulk Verification Controller (13E.4)
//
// POST   /api/v1/verifications/bulk          submit bulk (202)
// GET    /api/v1/verifications/bulk/:id/progress  get progress (200)
// GET    /api/v1/verifications/bulk/:id/results   get results (200)
// GET    /api/v1/verifications/bulk/:id/pdf       download PDF (200)
// ============================================================

import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  Res,
  ParseUUIDPipe,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentTenant, requireTenant } from '../../common/decorators/current-tenant.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { TenantScope } from '../../common/decorators/current-tenant.decorator';
import type { AuthUser } from '../../common/types/auth-user.type';
import {
  BulkVerificationSubmitDtoSchema,
  type BulkVerificationSubmitDto,
} from './dto/bulk-verification-submit.dto';
import { BulkVerificationService } from './bulk-verification.service';
import type { BulkProgressResponseDto } from './dto/bulk-progress.dto';
import type { BulkResultResponseDto } from './dto/bulk-result.dto';

@ApiTags('Verifications — Bulk')
@Controller({ path: 'verifications/bulk', version: '1' })
@UseGuards(JwtAuthGuard)
@Roles('MERCHANT', 'SUB_MERCHANT')
export class BulkVerificationController {
  constructor(private readonly bulk: BulkVerificationService) {}

  /** Submit up to 1000 receipts for bulk verification. */
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Submit bulk verification (up to 1000 receipts)' })
  @ApiResponse({ status: 202, description: 'Bulk job created' })
  @ApiResponse({ status: 400, description: 'Validation failed or insufficient credits' })
  async submitBulk(
    @CurrentUser() user: AuthUser,
    @CurrentTenant() tenant: TenantScope | undefined,
    @Body(new ZodValidationPipe(BulkVerificationSubmitDtoSchema)) dto: BulkVerificationSubmitDto,
  ) {
    const merchantId = requireTenant(tenant);
    return this.bulk.submitBulk(merchantId, user.id, dto);
  }

  /** Get bulk job progress (percentage completed). */
  @Get(':bulkId/progress')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get bulk verification progress' })
  @ApiResponse({ status: 200, description: 'Progress percentage' })
  @ApiResponse({ status: 404, description: 'Bulk job not found' })
  async getProgress(
    @CurrentUser() user: AuthUser,
    @CurrentTenant() tenant: TenantScope | undefined,
    @Param('bulkId', new ParseUUIDPipe()) bulkId: string,
  ): Promise<BulkProgressResponseDto> {
    // TODO: enforce tenant scoping on bulkId once merchantId is stored in Redis meta.
    return this.bulk.getProgress(bulkId);
  }

  /** Get aggregated bulk verification results. */
  @Get(':bulkId/results')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get bulk verification results breakdown' })
  @ApiResponse({ status: 200, description: 'Results breakdown with percentages' })
  @ApiResponse({ status: 404, description: 'Bulk job not found' })
  async getResults(
    @CurrentUser() user: AuthUser,
    @CurrentTenant() tenant: TenantScope | undefined,
    @Param('bulkId', new ParseUUIDPipe()) bulkId: string,
  ): Promise<BulkResultResponseDto> {
    return this.bulk.getResults(bulkId);
  }

  /** Download a PDF summary of bulk verification results. */
  @Get(':bulkId/pdf')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Download bulk verification PDF report' })
  @ApiResponse({ status: 200, description: 'PDF document' })
  @ApiResponse({ status: 404, description: 'Bulk job not found' })
  async getPdf(
    @Res() res: Response,
    @Param('bulkId', new ParseUUIDPipe()) bulkId: string,
  ): Promise<void> {
    const pdf = await this.bulk.generatePdf(bulkId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="bulk-verification-${bulkId.slice(0, 8)}.pdf"`);
    res.setHeader('Content-Length', String(pdf.length));
    res.end(pdf);
  }
}
