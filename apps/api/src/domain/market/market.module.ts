import { Logger, Module } from '@nestjs/common'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { Clock } from 'global/time/clock'

import { FakeInstrumentSource } from './client/fake-instrument-source'
import { FakeQuoteSource } from './client/fake-quote-source'
import { INSTRUMENT_SOURCE } from './client/instrument-source'
import { QUOTE_SOURCE } from './client/quote-source'
import { InstrumentSync } from './instrument-sync'
import { InstrumentSyncService } from './instrument-sync.service'
import { MarketController } from './market.controller'
import { MarketRepository } from './market.repository'
import { MarketService } from './market.service'

const logger = new Logger('MarketModule')

const notImplemented = (name: string) => {
  throw new Error(`${name} source "kis" is not implemented yet`)
}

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
        if (config.sources.quote === 'kis') return notImplemented('Quote')
        warnFake(config, 'quote')
        return new FakeQuoteSource(clock)
      },
    },
    {
      provide: INSTRUMENT_SOURCE,
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => {
        if (config.sources.instrument === 'kis') return notImplemented('Instrument')
        warnFake(config, 'instrument')
        return new FakeInstrumentSource()
      },
    },
  ],
  exports: [MarketService],
})
export class MarketModule {}
