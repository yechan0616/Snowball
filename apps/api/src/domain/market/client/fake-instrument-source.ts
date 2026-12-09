import { FAKE_INSTRUMENTS } from './fake-instruments'
import type { InstrumentSource, Market } from './instrument-source'

export class FakeInstrumentSource implements InstrumentSource {
  async fetchAll(market: Market) {
    return FAKE_INSTRUMENTS.filter((item) => item.market === market).map(
      ({ market, symbol, exchange, name, nameEn }) => ({ market, symbol, exchange, name, nameEn }),
    )
  }
}
