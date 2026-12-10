// ============================================================
// Yene Verify — Contact Repository
// Thin Prisma access layer for contact_messages.
// ============================================================

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { ContactMessage } from '@prisma/client';

export type ContactMessageRow = ContactMessage;

@Injectable()
export class ContactRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    name: string;
    email: string;
    business?: string | null;
    message: string;
    source?: string | null;
    ip?: string | null;
  }): Promise<ContactMessageRow> {
    return this.prisma.contactMessage.create({
      data: {
        id: crypto.randomUUID(),
        name: data.name,
        email: data.email,
        business: data.business ?? null,
        message: data.message,
        source: data.source ?? null,
        ip: data.ip ?? null,
      },
    });
  }
}
