import { Controller, Get, Header } from '@nestjs/common'

import {
  instrumentKeySchema,
  instrumentSearchQuerySchema,
  type Instrument,
  type InstrumentKey,
  type InstrumentSearchQuery,
  type Quote,
} from '@snowball/contracts'

import { ZodParams, ZodQuery } from 'global/http/zod.pipe'
import { Public } from 'global/security/public.decorator'

import { MarketService } from './market.service'

@Public()
@Controller()
export class MarketController {
  constructor(private readonly market: MarketService) {}

  @Get('instruments')
  @Header('Cache-Control', 'no-cache')
  search(
    @ZodQuery(instrumentSearchQuerySchema) query: InstrumentSearchQuery,
  ): Promise<Instrument[]> {
    return this.market.search(query)
  }

  @Get('instruments/:market/:symbol')
  @Header('Cache-Control', 'public, max-age=3600')
  instrument(@ZodParams(instrumentKeySchema) key: InstrumentKey): Promise<Instrument> {
    return this.market.getInstrument(key.market, key.symbol)
  }

  @Get('quotes/:market/:symbol')
  @Header('Cache-Control', 'no-cache')
  quote(@ZodParams(instrumentKeySchema) key: InstrumentKey): Promise<Quote> {
    return this.market.getQuote(key.market, key.symbol)
  }
}
