import { Logger, Module } from '@nestjs/common'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { Clock } from 'global/time/clock'

import { FakeInstrumentSource } from './client/fake-instrument-source'
import { FakeQuoteSource } from './client/fake-quote-source'
import { INSTRUMENT_SOURCE } from './client/instrument-source'
import { KisClient } from './client/kis/kis-client'
import { KisInstrumentSource } from './client/kis/kis-instrument-source'
import { KisQuoteSource } from './client/kis/kis-quote-source'
import { QUOTE_SOURCE } from './client/quote-source'
import { InstrumentSync } from './instrument-sync'
import { InstrumentSyncService } from './instrument-sync.service'
import { MarketController } from './market.controller'
import { MarketRepository } from './market.repository'
import { MarketService } from './market.service'

const logger = new Logger('MarketModule')

const warnFake = (config: AppConfig, name: string) => {
  if (config.nodeEnv === 'development') logger.warn(`Using fake ${name} source (example data)`)
}

@Module({
  controllers: [MarketController],
  providers: [
    MarketRepository,
    MarketService,
    InstrumentSyncService,
    InstrumentSync,
    {
      provide: QUOTE_SOURCE,
      inject: [APP_CONFIG, Clock],
      useFactory: (config: AppConfig, clock: Clock) => {
        const { appKey, appSecret, requestsPerSecond } = config.kis
        if (config.sources.quote === 'kis' && appKey && appSecret) {
          const client = new KisClient({ appKey, appSecret }, clock, { requestsPerSecond })
          return new KisQuoteSource(client, clock)
        }
        warnFake(config, 'quote')
        return new FakeQuoteSource(clock)
      },
    },
    {
      provide: INSTRUMENT_SOURCE,
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => {
        if (config.sources.instrument === 'kis') return new KisInstrumentSource()
        warnFake(config, 'instrument')
        return new FakeInstrumentSource()
      },
    },
  ],
  exports: [MarketService],
})
export class MarketModule {}
