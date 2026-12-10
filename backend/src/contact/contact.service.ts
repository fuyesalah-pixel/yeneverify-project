// ============================================================
// Yene Verify — Contact Service
// POST /api/v1/contact business logic.
// Rate limit: 5 submissions per IP per hour (Redis counter).
// ============================================================

import { Injectable } from '@nestjs/common';
import { AppError } from '../common/errors/app-error';
import { ERROR_CODES } from '../common/constants/error-codes';
import { RedisService } from '../redis/redis.service';
import { ContactRepository } from './contact.repository';
import type { CreateContactDto } from './dto/create-contact.dto';

const RATE_LIMIT_TTL_SECONDS = 60 * 60; // 1 hour
const RATE_LIMIT_MAX = 5;

@Injectable()
export class ContactService {
  constructor(
    private readonly repo: ContactRepository,
    private readonly redis: RedisService,
  ) {}

  async submit(dto: CreateContactDto & { ip?: string }) {
    const { ip, ...payload } = dto;

    if (ip) {
      const key = `contact:ip:${ip}`;
      const count = await this.redis.incr(key, RATE_LIMIT_TTL_SECONDS);
      if (count > RATE_LIMIT_MAX) {
        throw new AppError(
          ERROR_CODES.RATE_LIMITED,
          'Too many messages sent. Please try again later.',
          429,
        );
      }
    }

    const row = await this.repo.create({ ...payload, ip: ip ?? null });
    return { ok: true, id: row.id, createdAt: row.createdAt };
  }
}
