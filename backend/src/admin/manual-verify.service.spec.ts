// ============================================================
// Yene Verify — Admin Manual Verification unit tests
// Prisma, the adapter registry and the audit log are stubbed; the
// confusable-character recovery is exercised through a real adapter
// stub, so the 0/O behaviour is the one production ships.
// ============================================================

import { BadRequestException } from '@nestjs/common';
import { ManualVerifyService } from './manual-verify.service';
import type { PrismaService } from '../prisma/prisma.service';
import type { AuditService } from '../audit/audit.service';
import type { AdapterRegistry } from '../verification/adapters/adapter.registry';
import type {
  BankAdapter,
  VerifyInput,
  VerifyResult,
} from '../verification/adapters/adapter.interface';

const ACTOR = 'admin-user-1';

const verified = (reference: string): VerifyResult => ({
  status: 'VERIFIED',
  bankReference: reference,
  amountMinor: 49950n,
  currency: 'ETB',
  senderName: 'Abebe Kebede',
  receiverName: 'Selam Coffee',
  paidAt: new Date('2026-11-19T08:02:50.000Z'),
  metadata: { source: 'test-adapter', attempts: 1 },
});

const notFound = (): VerifyResult => ({
  status: 'FAKE',
  errorCode: 'BANK_REFERENCE_NOT_FOUND',
  errorMessage: 'The bank confirms this reference does not exist.',
  retryable: false,
  metadata: { attempts: 1 },
});

function stubAdapter(
  handler: (input: VerifyInput) => VerifyResult,
  bankCode: BankAdapter['bankCode'] = 'TELEBIRR',
): BankAdapter & { calls: VerifyInput[] } {
  const calls: VerifyInput[] = [];
  return {
    bankCode,
    displayName: 'Stub',
    calls,
    detect: () => true,
    extractReference: () => null,
    async verify(input) {
      calls.push(input);
      return handler(input);
    },
    async health() {
      return true;
    },
  };
}

function buildService(options: {
  adapter: BankAdapter;
  verification?: unknown;
}): {
  service: ManualVerifyService;
  prisma: { verification: { findUnique: jest.Mock; findFirst: jest.Mock } };
  audit: { log: jest.Mock };
} {
  const prisma = {
    verification: {
      findUnique: jest.fn().mockResolvedValue(options.verification ?? null),
      findFirst: jest.fn().mockResolvedValue(options.verification ?? null),
    },
  };
  const audit = { log: jest.fn() };
  const registry = { get: jest.fn().mockReturnValue(options.adapter) };

  const service = new ManualVerifyService(
    prisma as unknown as PrismaService,
    registry as unknown as AdapterRegistry,
    audit as unknown as AuditService,
  );

  return { service, prisma, audit };
}

describe('ManualVerifyService', () => {
  it('returns a VERIFIED verdict with the receipt fields and audits the check', async () => {
    const adapter = stubAdapter((input) => verified(input.referenceNormalized));
    const { service, audit } = buildService({ adapter });

    const result = await service.verify({
      reference: 'DEV230123HH',
      bankCode: 'TELEBIRR',
      actorUserId: ACTOR,
    });

    expect(result.verdict).toBe('VERIFIED');
    expect(result.referenceNormalized).toBe('DEV230123HH');
    expect(result.amountMinor).toBe('49950');
    expect(result.currency).toBe('ETB');
    expect(result.paidAt).toBe('2026-11-19T08:02:50.000Z');
    expect(result.variantUsed).toBe(false);
    expect(result.receipt).toBeNull();
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        actorType: 'ADMIN',
        actorUserId: ACTOR,
        action: 'verification.manual.check',
        metadata: expect.objectContaining({ bankCode: 'TELEBIRR', verdict: 'VERIFIED' }),
      }),
    );
  });

  it('normalizes the typed reference before calling the bank', async () => {
    const adapter = stubAdapter((input) => verified(input.referenceNormalized));
    const { service } = buildService({ adapter });

    const result = await service.verify({
      reference: ' dev-2301 23hh ',
      bankCode: 'TELEBIRR',
      actorUserId: ACTOR,
    });

    expect(adapter.calls[0].referenceNormalized).toBe('DEV230123HH');
    expect(result.reference).toBe('dev-2301 23hh');
  });

  it('recovers a 0/O misread and reports the variant that verified', async () => {
    const adapter = stubAdapter((input) =>
      input.referenceNormalized === 'DK73SRT00P' ? verified(input.referenceNormalized) : notFound(),
    );
    const { service } = buildService({ adapter });

    const result = await service.verify({
      reference: 'DK73SRTO0P',
      bankCode: 'TELEBIRR',
      actorUserId: ACTOR,
    });

    expect(result.verdict).toBe('VERIFIED');
    expect(result.variantUsed).toBe(true);
    expect(result.matchedReference).toBe('DK73SRT00P');
    expect(result.triedVariants).toEqual(['DK735RTO0P', 'DK73SRT00P']);
  });

  it('keeps FAKE when no variant verifies', async () => {
    const adapter = stubAdapter(() => notFound());
    const { service } = buildService({ adapter });

    const result = await service.verify({
      reference: 'DK73SRTO0P',
      bankCode: 'TELEBIRR',
      actorUserId: ACTOR,
    });

    expect(result.verdict).toBe('FAKE');
    expect(result.variantUsed).toBe(false);
    expect(result.matchedReference).toBe('DK73SRTO0P');
    expect(result.errorCode).toBe('BANK_REFERENCE_NOT_FOUND');
  });

  it('passes the linked merchant CBE account digits to the adapter', async () => {
    const adapter = stubAdapter((input) => verified(input.referenceNormalized), 'CBE');
    const { service } = buildService({
      adapter,
      verification: {
        id: 'verification-1',
        status: 'NEEDS_REVIEW',
        merchantId: 'merchant-1',
        ocrRawText: 'Commercial Bank of Ethiopia FT26195DBK5W',
        clientOcrText: 'FT26195DBK5W',
        merchant: {
          id: 'merchant-1',
          businessName: 'Selam Coffee',
          verificationAccounts: { cbe: { full: '1000123456789', last8: '34567890' } },
        },
        receipt: null,
      },
    });

    const result = await service.verify({
      reference: 'FT26195DBK5W',
      bankCode: 'CBE',
      verificationId: 'verification-1',
      actorUserId: ACTOR,
    });

    expect(adapter.calls[0].supplementary).toMatchObject({ last8: '34567890' });
    expect(result.merchant).toEqual({ id: 'merchant-1', businessName: 'Selam Coffee' });
    expect(result.ocrText).toBe('Commercial Bank of Ethiopia FT26195DBK5W');
    expect(result.verificationStatus).toBe('NEEDS_REVIEW');
  });

  it('lets an admin-supplied account suffix override the stored one', async () => {
    const adapter = stubAdapter((input) => verified(input.referenceNormalized), 'CBE');
    const { service } = buildService({
      adapter,
      verification: {
        id: 'verification-1',
        status: 'NEEDS_REVIEW',
        merchantId: 'merchant-1',
        ocrRawText: null,
        clientOcrText: null,
        merchant: {
          id: 'merchant-1',
          businessName: 'Selam Coffee',
          verificationAccounts: { cbe: { full: '1000123456789', last8: '34567890' } },
        },
        receipt: {
          id: 'receipt-1',
          mimeType: 'image/jpeg',
          sizeBytes: 4096,
          createdAt: new Date('2026-11-19T08:00:00.000Z'),
          deletedAt: null,
        },
      },
    });

    const result = await service.verify({
      reference: 'FT26195DBK5W',
      bankCode: 'CBE',
      verificationId: 'verification-1',
      accountSuffix: '99999999',
      actorUserId: ACTOR,
    });

    expect(adapter.calls[0].supplementary).toMatchObject({ last8: '99999999' });
    expect(result.receipt).toEqual({
      id: 'receipt-1',
      mimeType: 'image/jpeg',
      sizeBytes: 4096,
      createdAt: '2026-11-19T08:00:00.000Z',
    });
  });

  it('attaches the newest verification that used the reference', async () => {
    const adapter = stubAdapter((input) => verified(input.referenceNormalized));
    const { service, prisma } = buildService({
      adapter,
      verification: {
        id: 'verification-9',
        status: 'FAKE',
        merchantId: 'merchant-2',
        ocrRawText: 'Transaction Number: DEV230123HH',
        clientOcrText: null,
        merchant: { id: 'merchant-2', businessName: 'Bole Cafe', verificationAccounts: {} },
        receipt: null,
      },
    });

    const result = await service.verify({
      reference: 'DEV230123HH',
      bankCode: 'TELEBIRR',
      actorUserId: ACTOR,
    });

    expect(prisma.verification.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { referenceNormalized: 'DEV230123HH' } }),
    );
    expect(result.verificationId).toBe('verification-9');
  });

  it('turns an adapter throw into an ERROR verdict instead of a 500', async () => {
    const adapter = stubAdapter(() => {
      throw new Error('socket hang up');
    });
    const { service } = buildService({ adapter });

    const result = await service.verify({
      reference: 'DEV230123HH',
      bankCode: 'TELEBIRR',
      actorUserId: ACTOR,
    });

    expect(result.verdict).toBe('ERROR');
    expect(result.retryable).toBe(true);
    expect(result.errorCode).toBe('BANK_ADAPTER_ERROR');
  });

  it('rejects a malformed reference before any bank call', async () => {
    const adapter = stubAdapter((input) => verified(input.referenceNormalized));
    const { service } = buildService({ adapter });

    await expect(
      service.verify({ reference: 'x', bankCode: 'TELEBIRR', actorUserId: ACTOR }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.verify({ reference: 'ref<script>', bankCode: 'TELEBIRR', actorUserId: ACTOR }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(adapter.calls).toHaveLength(0);
  });

  it('flags a reference that does not match the bank shape', async () => {
    const adapter = stubAdapter((input) => verified(input.referenceNormalized), 'CBE');
    const { service } = buildService({ adapter });

    const result = await service.verify({
      reference: 'DK73SRTO0P',
      bankCode: 'CBE',
      actorUserId: ACTOR,
    });

    expect(result.shapeWarning).toContain('CBE reference shape');
  });
});
