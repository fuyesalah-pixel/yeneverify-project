import { Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { StorageService } from '../../storage/storage.service';

@Injectable()
export class StorageHealthIndicator extends HealthIndicator {
  constructor(private readonly storage: StorageService) {
    super();
  }

  async isHealthy(key = 'storage'): Promise<HealthIndicatorResult> {
    // Always probe the active driver. The previous dev shortcut reported a
    // false "up" for an unconfigured bucket, which is exactly what made the
    // admin health page look healthy while uploads were failing.
    const driver = this.storage.activeDriverName();
    const ok = await this.storage.isHealthy();
    const result = this.getStatus(key, ok, {
      driver,
      message: ok
        ? `storage: ${driver} reachable`
        : `storage: ${driver} unreachable`,
    });
    if (!ok) throw new HealthCheckError('Storage (R2/Minio/local) is unreachable', result);
    return result;
  }
}
