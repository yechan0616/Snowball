import { Logger, Module } from '@nestjs/common'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { Clock } from 'global/time/clock'

import { FakeFxSource } from './client/fake-fx-source'
import { FX_SOURCE } from './client/fx-source'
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
        if (config.sources.fx === 'koreaexim') {
          throw new Error('Fx source "koreaexim" is not implemented yet')
        }
        if (config.nodeEnv === 'development') logger.warn('Using fake fx source (example data)')
        return new FakeFxSource(clock)
      },
    },
  ],
  exports: [FxService],
})
export class FxModule {}
