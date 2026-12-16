// ============================================================
// Yene Verify — Sub-Merchant Invites Service Unit Tests
//
// The invite form identifies a team member by email now, so the
// service must resolve the invitee by login email (googleEmail) and
// keep the legacy phone lookup working for older app builds.
// ============================================================

// The tenant resolver is untouched by invite creation and pulls in an ESM
// cache-manager build that jest's CJS transform cannot load.
jest.mock('../tenant/tenant.resolver.service', () => ({
  TenantResolverService: class {},
}));

import { SubMerchantInvitesService } from './sub-merchant-invites.service';
import { InvalidInviteError } from './errors';

function setup(prismaOverrides: Record<string, any> = {}) {
  const prisma = {
    merchant: {
      findUnique: jest.fn().mockResolvedValue({ currentPackageCode: null }),
    },
    package: { findUnique: jest.fn() },
    subMerchant: {
      count: jest.fn().mockResolvedValue(0),
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({ id: 'sm-1' }),
    },
    user: {
      findFirst: jest
        .fn()
        .mockResolvedValue({ id: 'u1', fullName: 'Member', role: 'MERCHANT' }),
      findUnique: jest
        .fn()
        .mockResolvedValue({ id: 'u2', fullName: 'Phone Member', role: 'MERCHANT' }),
    },
    ...prismaOverrides,
  };

  const config: any = {
    jwt: { accessSecret: 'x'.repeat(32), issuer: 'test', audience: 'test' },
    app: { url: 'https://app.yeneverify.test' },
  };

  const notifications = { notify: jest.fn().mockResolvedValue(undefined) };
  const service = new SubMerchantInvitesService(
    config,
    prisma as any,
    { invalidate: jest.fn(), invalidateMerchant: jest.fn() } as any,
    { log: jest.fn() } as any,
    notifications as any,
  );

  return { service, prisma, notifications };
}

const INVITER = 'user-inviter';
const MERCHANT = 'merchant-1';

describe('SubMerchantInvitesService.invite', () => {
  it('resolves the invitee by login email (case-insensitive) and normalizes it', async () => {
    const { service, prisma } = setup();

    const result = await service.invite(MERCHANT, INVITER, {
      email: '  Member@Example.com ',
      name: 'Member',
      branchLabel: 'Bole',
    });

    expect(prisma.user.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { googleEmail: { equals: 'member@example.com', mode: 'insensitive' } },
      }),
    );
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(prisma.subMerchant.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          merchantId: MERCHANT,
          userId: 'u1',
          branchLabel: 'Bole',
          status: 'INVITED',
        }),
      }),
    );
    expect(result.inviteId).toBe('sm-1');
    expect(result.inviteUrl).toContain('https://app.yeneverify.test/invite/');
  });

  it('rejects an email that has no account', async () => {
    const { service, prisma } = setup({
      user: {
        findFirst: jest.fn().mockResolvedValue(null),
        findUnique: jest.fn(),
      },
    });

    await expect(
      service.invite(MERCHANT, INVITER, { email: 'nobody@example.com' }),
    ).rejects.toMatchObject({
      details: { reason: 'no_account_for_email' },
    });
    expect(prisma.subMerchant.create).not.toHaveBeenCalled();
  });

  it('still accepts the legacy phone identifier', async () => {
    const { service, prisma } = setup();

    await service.invite(MERCHANT, INVITER, { phone: '+251922333444' });

    expect(prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { phone: '+251922333444' } }),
    );
    expect(prisma.user.findFirst).not.toHaveBeenCalled();
  });

  it('rejects when neither email nor phone is provided', async () => {
    const { service } = setup();

    await expect(service.invite(MERCHANT, INVITER, {})).rejects.toBeInstanceOf(
      InvalidInviteError,
    );
  });
});
