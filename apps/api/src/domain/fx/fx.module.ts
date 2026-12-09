import { Logger, Module } from '@nestjs/common'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { Clock } from 'global/time/clock'

import { FakeFxSource } from './client/fake-fx-source'
import { FX_SOURCE } from './client/fx-source'
import { KoreaEximFxSource } from './client/koreaexim-fx-source'
import { FxController } from './fx.controller'
import { FxService } from './fx.service'

const logger = new Logger('FxModule')

@Module({
  controllers: [FxController],
  providers: [
    FxService,
    {
      provide: FX_SOURCE,
      inject: [APP_CONFIG, Clock],
      useFactory: (config: AppConfig, clock: Clock) => {
        const { authKey } = config.koreaExim
        if (config.sources.fx === 'koreaexim' && authKey)
          return new KoreaEximFxSource(authKey, clock)
        if (config.nodeEnv === 'development') logger.warn('Using fake fx source (example data)')
        return new FakeFxSource(clock)
      },
    },
  ],
  exports: [FxService],
})
export class FxModule {}
