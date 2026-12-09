import type { Clock } from 'global/time/clock'

import { FAKE_INSTRUMENTS } from './fake-instruments'
import type { InstrumentRef, QuoteSource } from './quote-source'

type FakePrice = { price: string; previousClose: string | null }

const keyOf = ({ market, symbol }: Pick<InstrumentRef, 'market' | 'symbol'>) =>
  `${market}:${symbol}`

const DEFAULT_PRICE: FakePrice = { price: '10000', previousClose: '10000' }

export class FakeQuoteSource implements QuoteSource {
  readonly name = 'fake'
  private readonly overrides = new Map<string, FakePrice>()
  private readonly failing = new Set<string>()
  calls = 0

  constructor(private readonly clock: Clock) {}

  async getQuote(instrument: InstrumentRef) {
    this.calls += 1
    const key = keyOf(instrument)
    if (this.failing.has(key)) throw new Error(`Fake quote failure for ${key}`)

    const listed = FAKE_INSTRUMENTS.find((item) => keyOf(item) === key)
    const quote = this.overrides.get(key) ?? listed ?? DEFAULT_PRICE
    return { price: quote.price, previousClose: quote.previousClose, asOf: this.clock.now() }
  }

  set(market: InstrumentRef['market'], symbol: string, quote: FakePrice) {
    this.failing.delete(keyOf({ market, symbol }))
    this.overrides.set(keyOf({ market, symbol }), quote)
  }

  fail(market: InstrumentRef['market'], symbol: string) {
    this.failing.add(keyOf({ market, symbol }))
  }

  reset() {
    this.overrides.clear()
    this.failing.clear()
    this.calls = 0
  }
}
