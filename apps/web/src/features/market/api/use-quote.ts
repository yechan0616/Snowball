import { useQuery } from '@tanstack/react-query'

import type { Market } from '@snowball/calc'
import { routes, type Quote } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { marketKeys } from './keys'

const QUOTE_STALE_MS = 10_000

export function useQuote(market: Market, symbol: string | null) {
  return useQuery({
    queryKey: marketKeys.quote(market, symbol ?? ''),
    queryFn: ({ signal }) => apiFetch<Quote>(routes.quotes.byKey(market, symbol ?? ''), { signal }),
    enabled: symbol !== null,
    staleTime: QUOTE_STALE_MS,
  })
}
