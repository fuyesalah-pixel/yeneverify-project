import { Injectable } from '@nestjs/common';
import {
  HealthIndicator,
  HealthIndicatorResult,
  HealthCheckError,
} from '@nestjs/terminus';
import { AppConfigService } from '../../config';
import { GoogleVisionProvider } from '../../ocr/providers/google-vision.provider';
import { NotificationsService } from '../../notifications/notifications.service';

/**
 * Google Vision readiness.
 *
 * Vision is only probed when it is the active OCR provider. When the engine
 * runs on tesseract or the mock, the check reports `up` with an explicit note
 * so the admin page does not imply a service was pinged that is not in use.
 */
@Injectable()
export class VisionHealthIndicator extends HealthIndicator {
  constructor(
    private readonly config: AppConfigService,
    private readonly vision: GoogleVisionProvider,
  ) {
    super();
  }

  async isHealthy(key = 'vision'): Promise<HealthIndicatorResult> {
    const provider = this.config.ocr.provider;
    if (provider !== 'google-vision') {
      return this.getStatus(key, true, {
        provider,
        inUse: false,
        message: `vision: not in use (OCR_PROVIDER=${provider})`,
      });
    }

    const reachable = await this.vision.health();
    const result = this.getStatus(key, reachable, {
      provider,
      inUse: true,
      mock: this.config.vision.mock,
      message: reachable
        ? 'vision: credentials readable'
        : 'vision: credentials file missing or unreadable',
    });
    if (!reachable) {
      throw new HealthCheckError('Google Vision credentials are unavailable', result);
    }
    return result;
  }
}

/** Firebase Cloud Messaging readiness, including the mock provider. */
@Injectable()
export class FcmHealthIndicator extends HealthIndicator {
  constructor(private readonly notifications: NotificationsService) {
    super();
  }

  async isHealthy(key = 'fcm'): Promise<HealthIndicatorResult> {
    const provider = this.notifications.fcmProviderName();
    const healthy = await this.notifications.fcmHealth();
    const result = this.getStatus(key, healthy, {
      provider,
      message: healthy
        ? `fcm: ${provider} ready`
        : `fcm: ${provider} probe failed`,
    });
    if (!healthy) {
      throw new HealthCheckError('FCM provider is not reachable', result);
    }
    return result;
  }
}
