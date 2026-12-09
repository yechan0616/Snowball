import type { Exchange, Market } from './instrument-source'

export const QUOTE_SOURCE = Symbol('QUOTE_SOURCE')

export type InstrumentRef = {
  market: Market
  symbol: string
  exchange: Exchange
}

export type SourceQuote = {
  price: string
  previousClose: string | null
  asOf: Date
}

export type QuoteSource = {
  readonly name: 'kis' | 'fake'
  getQuote(instrument: InstrumentRef): Promise<SourceQuote>
}
