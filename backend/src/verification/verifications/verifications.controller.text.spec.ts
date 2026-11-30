// Phase 1 text-first controller wiring. Kept in its own spec so the
// existing (heavily edited) controller spec stays untouched.

import { VerificationsController } from './verifications.controller';
import type { VerificationsService } from './verifications.service';
import { TenantIsolationError } from '../../common/errors/domain-errors';
import type { AuthUser } from '../../common/types/auth-user.type';
import type { VerifyTextDto } from './dto/verify-text.dto';

const user: AuthUser = { id: 'user-1', role: 'MERCHANT', merchantId: 'merchant-1' };

const dto: VerifyTextDto = {
  clientOcrText: 'CBE transfer FT26195DBK5W81465291',
  clientOcrConfidence: 0.9,
  source: 'TRANSACTION',
};

describe('VerificationsController.submitText', () => {
  const submitText = jest.fn(async () => ({
    verificationId: 'verif-text-1',
    status: 'PENDING' as const,
    createdAt: new Date('2026-11-30T00:00:00.000Z').toISOString(),
  }));
  const service = { submitText } as unknown as VerificationsService;

  beforeEach(() => submitText.mockClear());

  it('passes the resolved tenant merchantId and text dto to the service', async () => {
    const controller = new VerificationsController(service);

    const res = await controller.submitText(user, { merchantId: 'merchant-1' }, dto);

    expect(res.status).toBe('PENDING');
    expect(submitText).toHaveBeenCalledWith({
      user,
      merchantId: 'merchant-1',
      dto,
    });
  });

  it('rejects a request without a DB-resolved tenant', async () => {
    const controller = new VerificationsController(service);

    await expect(
      controller.submitText({ ...user, merchantId: undefined }, undefined, dto),
    ).rejects.toBeInstanceOf(TenantIsolationError);
    expect(submitText).not.toHaveBeenCalled();
  });
});
