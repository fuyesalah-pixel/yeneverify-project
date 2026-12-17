import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { AppConfigService } from '../config/config.service';
import { PlatformConfigService } from '../platform-config/platform-config.service';
import pkg from '../../package.json';

@ApiTags('Health')
@Controller('version')
export class VersionController {
  constructor(
    private readonly config: AppConfigService,
    private readonly platform: PlatformConfigService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'App version info' })
  version() {
    return {
      name: pkg.name,
      version: pkg.version,
      commit: this.config.gitSha ?? 'dev',
      env: this.config.runtime.nodeEnv,
    };
  }

  /**
   * Public mobile app version policy. The app calls this on startup to
   * decide whether to show a force/optional/useful update prompt.
   */
  @Get('app')
  @Public()
  @ApiOperation({ summary: 'Mobile app update policy (public)' })
  async appVersionPolicy() {
    const policy = await this.platform.getAppVersionPolicy();
    return policy;
  }
}
