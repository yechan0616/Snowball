import type { InstrumentRow } from '../market.schema'

export const INSTRUMENT_SOURCE = Symbol('INSTRUMENT_SOURCE')

export type Market = InstrumentRow['market']
export type Exchange = InstrumentRow['exchange']

export type SourceInstrument = {
  market: Market
  symbol: string
  exchange: Exchange
  name: string
  nameEn: string | null
}

export type InstrumentSource = {
  fetchAll(market: Market): Promise<SourceInstrument[]>
}
