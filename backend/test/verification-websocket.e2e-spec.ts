import { Test } from '@nestjs/testing';
import { INestApplication, VersioningType } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import request from 'supertest';
import { createHash } from 'crypto';
import { promises as fs } from 'fs';
import { resolve } from 'path';
import { io, type Socket } from 'socket.io-client';
import { AppModule } from '../src/app.module';
import { AppConfigService } from '../src/config/config.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { TokenService } from '../src/auth/tokens/token.service';
import { CreditsService } from '../src/credits/credits.service';

const JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9,
]);
const sha256 = (buf: Buffer) => createHash('sha256').update(buf).digest('hex');

describe('Verification WebSocket (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tokenService: TokenService;
  let cfg: AppConfigService;
  let merchantToken: string;
  let httpServer: any;
  let port: number;
  let wsClient: Socket | null = null;

  const merchantUserId = '018f8c1a-0000-7000-8000-0000000e4f01';
  const merchantDeviceId = '018f8c1a-0000-7000-8000-0000000e4f02';
  const merchantSessionId = '018f8c1a-0000-7000-8000-0000000e4f03';
  const merchantId = '018f8c1a-0000-7000-8000-0000000e4f04';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication({ logger: ['error', 'warn'] });
    cfg = app.get(AppConfigService);
    app.useWebSocketAdapter(new IoAdapter(app));
    app.setGlobalPrefix(cfg.runtime.apiPrefix, {
      exclude: ['health', 'health/ready', 'docs', 'version', '/'],
    });
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: cfg.runtime.apiVersion.replace(/^v/i, ''),
    });
    await app.init();
    await app.listen(0, '127.0.0.1');
    const addr = app.getHttpServer().address();
    port = typeof addr === 'object' && addr ? (addr as any).port : 3000;
    httpServer = app.getHttpServer();

    prisma = app.get(PrismaService);
    tokenService = app.get(TokenService);

    await prisma.user.upsert({
      where: { id: merchantUserId },
      update: { status: 'ACTIVE', role: 'MERCHANT' },
      create: {
        id: merchantUserId,
        phone: '+251944440011',
        phoneVerifiedAt: new Date(),
        fullName: 'E2E WS Merchant',
        role: 'MERCHANT',
        status: 'ACTIVE',
      },
    });
    await prisma.merchant.upsert({
      where: { id: merchantId },
      update: { status: 'ACTIVE' },
      create: {
        id: merchantId,
        ownerUserId: merchantUserId,
        businessName: 'E2E WS Merchant Co',
        status: 'ACTIVE',
      },
    });
    const credits = app.get(CreditsService);
    const merchantLedger = await prisma.creditTransaction.aggregate({
      where: { merchantId, type: { not: 'ADJUSTMENT' } },
      _sum: { amount: true },
    });
    if ((merchantLedger._sum.amount ?? 0n) < 100n) {
      await credits.grant({
        merchantId,
        amount: 100n,
        type: 'GRANT',
        reason: 'E2E websocket fixture balance',
      });
    }
    await prisma.device.upsert({
      where: { id: merchantDeviceId },
      update: { revokedAt: null },
      create: {
        id: merchantDeviceId,
        userId: merchantUserId,
        deviceFingerprint: 'e2e-ws-fp',
        platform: 'ANDROID',
      },
    });
    await prisma.session.upsert({
      where: { id: merchantSessionId },
      update: { revokedAt: null, expiresAt: new Date(Date.now() + 3_600_000) },
      create: {
        id: merchantSessionId,
        userId: merchantUserId,
        deviceId: merchantDeviceId,
        refreshTokenHash: sha256(Buffer.from('e2e-ws-fp')),
        expiresAt: new Date(Date.now() + 3_600_000),
      },
    });
    merchantToken = tokenService.signAccessToken({
      sub: merchantUserId,
      role: 'MERCHANT',
      merchantId,
      sid: merchantSessionId,
      did: merchantDeviceId,
    });
    await prisma.verification.deleteMany({ where: { merchantId } });
    await prisma.receipt.deleteMany({ where: { merchantId } });
  }, 90_000);

  afterAll(async () => {
    try {
      wsClient?.disconnect();
    } catch {}
    try {
      await prisma.verification.deleteMany({ where: { merchantId } });
      await prisma.receipt.deleteMany({ where: { merchantId } });
    } catch {}
    await app?.close();
  });

  it('emits verification:result over websocket after submit', async () => {
    // Connect socket.io client with auth token.
    wsClient = io(`http://127.0.0.1:${port}`, {
      auth: { token: merchantToken },
      transports: ['websocket'],
      reconnection: false,
    });
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('ws connect timeout')), 10_000);
      wsClient!.once('connect', () => {
        clearTimeout(timeout);
        resolve();
      });
      wsClient!.once('connect_error', (err: any) => {
        clearTimeout(timeout);
        reject(err);
      });
    });

    const resultPromise = new Promise<any>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('ws result timeout')), 30_000);
      wsClient!.on('verification:result', (data: any) => {
        clearTimeout(timeout);
        resolve(data);
      });
    });

    // Upload receipt
    const presign = await request(httpServer)
      .post('/api/v1/receipts/presign')
      .set('Authorization', `Bearer ${merchantToken}`)
      .send({ fileName: 'ws-e2e.jpg', mimeType: 'image/jpeg', sizeBytes: JPEG.length, inputMethod: 'PHOTO' })
      .expect(200);
    const target = new URL(presign.body.uploadUrl as string);
    await request(httpServer)
      .put(`${target.pathname}${target.search}`)
      .send(JPEG)
      .expect(200);
    const complete = await request(httpServer)
      .post('/api/v1/receipts/complete')
      .set('Authorization', `Bearer ${merchantToken}`)
      .send({ storageKey: presign.body.storageKey, inputMethod: 'PHOTO', sha256: sha256(JPEG) })
      .expect(201);

    // Submit verification
    const submit = await request(httpServer)
      .post('/api/v1/verifications')
      .set('Authorization', `Bearer ${merchantToken}`)
      .send({ receiptId: complete.body.receiptId })
      .expect(201);
    expect(submit.body.verificationId).toBeDefined();
    expect(submit.body.status).toBe('PENDING');

    const payload = await resultPromise;
    expect(payload.verificationId).toBe(submit.body.verificationId);
    expect(typeof payload.status).toBe('string');
    expect(['VERIFIED', 'FAKE', 'DUPLICATE', 'NEEDS_REVIEW', 'ERROR']).toContain(payload.status);
    expect(payload).toHaveProperty('retryable');
  }, 60_000);
});