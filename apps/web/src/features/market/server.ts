import 'server-only'

import type { Market } from '@snowball/calc'
import { routes, type Instrument } from '@snowball/contracts'

import { serverFetch } from 'shared/api/server-client'

export async function getInstrument(market: Market, symbol: string) {
  try {
    return await serverFetch<Instrument>(routes.instruments.byKey(market, symbol))
  } catch (error) {
    // The calculator works without the name; a shared link must not fail on it
    console.error(error)
    return null
  }
}
