import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { TokenService } from '../auth/tokens/token.service';
import { PrismaService } from '../prisma/prisma.service';
import { AppConfigService } from '../config/config.service';

type VerdictPushPayload = {
  verificationId: string;
  status: string;
  errorCode: string | null;
  retryable: boolean;
  bankCode?: string | null;
  bankReference?: string | null;
  amountMinor?: string | null;
  senderName?: string | null;
  receiverName?: string | null;
  paidAt?: string | null;
};

@WebSocketGateway({
  cors: {
    origin: (_origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) =>
      callback(null, true),
    credentials: true,
  },
})
export class VerificationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(VerificationGateway.name);

  @WebSocketServer()
  server?: Server;

  constructor(
    private readonly tokens: TokenService,
    private readonly prisma: PrismaService,
    _config: AppConfigService,
  ) {
    void _config;
  }

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token = this.extractToken(client);
      if (!token) {
        client.disconnect(true);
        return;
      }

      const claims = await this.tokens.verifyAccessToken(token);
      const session = await this.prisma.session.findUnique({
        where: { id: claims.sid },
        include: {
          user: {
            select: {
              id: true,
              status: true,
              ownedMerchant: { select: { id: true } },
              subMerchantProfile: { select: { merchantId: true } },
            },
          },
          device: { select: { id: true, revokedAt: true } },
        },
      });

      if (!session) {
        client.disconnect(true);
        return;
      }
      if (session.revokedAt || session.expiresAt < new Date()) {
        client.disconnect(true);
        return;
      }
      if (session.device.revokedAt || session.user.status !== 'ACTIVE') {
        client.disconnect(true);
        return;
      }

      // Do NOT trust token claims for tenant identity; resolve from DB.
      const userId = session.userId;
      const merchantId =
        session.user.ownedMerchant?.id ??
        session.user.subMerchantProfile?.merchantId;
      if (!merchantId) {
        client.disconnect(true);
        return;
      }

      client.data.userId = userId;
      client.data.merchantId = merchantId;
      await client.join(`user:${userId}`);
      await client.join(`merchant:${merchantId}`);
    } catch (err) {
      this.logger.warn(
        `ws.connection_rejected error=${err instanceof Error ? err.message : String(err)}`,
      );
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket): void {
    // Rooms are cleaned up by socket.io; nothing else to release.
    void client;
  }

  emitVerdict(merchantId: string, verificationId: string, payload: VerdictPushPayload): void {
    try {
      this.server?.to(`merchant:${merchantId}`).emit('verification:result', payload);
    } catch (err) {
      this.logger.warn(
        `ws.emit_failed verificationId=${verificationId} merchantId=${merchantId} error=${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  private extractToken(client: Socket): string | null {
    const authToken = client.handshake.auth?.token;
    if (typeof authToken === 'string' && authToken.trim()) return authToken.trim();

    const queryToken = client.handshake.query?.token;
    if (typeof queryToken === 'string' && queryToken.trim()) return queryToken.trim();
    if (Array.isArray(queryToken) && typeof queryToken[0] === 'string' && queryToken[0].trim()) {
      return queryToken[0].trim();
    }

    const header = client.handshake.headers.authorization;
    if (typeof header === 'string' && header.toLowerCase().startsWith('bearer ')) {
      return header.slice(7).trim();
    }
    return null;
  }
}