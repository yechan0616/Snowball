import type { Market } from '@snowball/calc'

export const marketKeys = {
  search: (market: Market, query: string) => ['market', 'search', market, query] as const,
  quote: (market: Market, symbol: string) => ['market', 'quote', market, symbol] as const,
}
