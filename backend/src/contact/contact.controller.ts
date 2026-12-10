// ============================================================
// Yene Verify — Contact Controller
// POST /api/v1/contact (public, no auth).
// ============================================================

import { Body, Controller, Post, Ip, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { SkipOnboarding } from '../common/decorators/skip-onboarding.decorator';
import { SkipTenant } from '../common/decorators/skip-tenant.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { CreateContactDtoSchema, type CreateContactDto } from './dto/create-contact.dto';
import { ContactService } from './contact.service';

@ApiTags('Contact')
@Controller({ path: 'contact', version: '1' })
@Public()
@SkipOnboarding()
@SkipTenant()
export class ContactController {
  constructor(private readonly contact: ContactService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Send a message to the Yene Verify team' })
  @ApiResponse({ status: 201, description: 'Message stored for the support inbox' })
  @ApiResponse({ status: 429, description: 'Rate limited' })
  async submit(
    @Body(new ZodValidationPipe(CreateContactDtoSchema)) dto: CreateContactDto,
    @Ip() ip: string,
  ) {
    return this.contact.submit({ ...dto, ip });
  }
}
