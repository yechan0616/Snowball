import { Inject, Injectable, Logger } from '@nestjs/common'

import { currencyOf, priceChange } from '@snowball/calc'
import type { Instrument, InstrumentSearchQuery, Quote } from '@snowball/contracts'

import { TtlCache } from 'global/cache/ttl-cache'
import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { BusinessException } from 'global/error/business-exception'
import { Clock } from 'global/time/clock'

import type { Market } from './client/instrument-source'
import { QUOTE_SOURCE, type QuoteSource, type SourceQuote } from './client/quote-source'
import { MarketError } from './market.errors'
import { MarketRepository } from './market.repository'
import type { InstrumentRow } from './market.schema'

const STALE_LIMIT_MS = 10 * 60 * 1000

export const toInstrumentResponse = (row: InstrumentRow): Instrument => ({
  market: row.market,
  symbol: row.symbol,
  exchange: row.exchange,
  name: row.name,
  nameEn: row.nameEn,
  currency: currencyOf(row.market),
})

@Injectable()
export class MarketService {
  private readonly logger = new Logger(MarketService.name)
  private readonly quotes: TtlCache<string, SourceQuote>

  constructor(
    private readonly repository: MarketRepository,
    @Inject(QUOTE_SOURCE) private readonly quoteSource: QuoteSource,
    @Inject(APP_CONFIG) config: AppConfig,
    clock: Clock,
  ) {
    this.quotes = new TtlCache(clock, config.cache.quoteTtlMs)
  }

  async search({ q, market, limit }: InstrumentSearchQuery) {
    const rows = await this.repository.search({ query: q, market, limit })
    return rows.map(toInstrumentResponse)
  }

  async getInstrument(market: Market, symbol: string) {
    return toInstrumentResponse(await this.findRow(market, symbol))
  }

  async getQuote(market: Market, symbol: string): Promise<Quote> {
    const row = await this.findRow(market, symbol)
    const key = `${market}:${symbol}`

    try {
      const quote = await this.quotes.getOrLoad(key, () => this.quoteSource.getQuote(row))
      return this.toQuoteResponse(row, quote, false)
    } catch (error) {
      const stale = this.quotes.getStale(key, STALE_LIMIT_MS)
      this.logger.warn(`Quote source failed for ${key}: ${String(error)}`)
      if (!stale) throw new BusinessException(MarketError.QUOTE_UNAVAILABLE)
      return this.toQuoteResponse(row, stale, true)
    }
  }

  private async findRow(market: Market, symbol: string) {
    const row = await this.repository.find(market, symbol)
    if (!row) throw new BusinessException(MarketError.INSTRUMENT_NOT_FOUND)
    return row
  }

  private toQuoteResponse(row: InstrumentRow, quote: SourceQuote, stale: boolean): Quote {
    return {
      market: row.market,
      symbol: row.symbol,
      price: quote.price,
      previousClose: quote.previousClose,
      ...priceChange(row.market, quote.price, quote.previousClose),
      currency: currencyOf(row.market),
      asOf: quote.asOf.toISOString(),
      stale,
      source: this.quoteSource.name,
    }
  }
}
