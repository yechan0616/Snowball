import { keepPreviousData, useQuery } from '@tanstack/react-query'

import type { Market } from '@snowball/calc'
import { INSTRUMENT_SEARCH_MAX, routes, type Instrument } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { marketKeys } from './keys'

const SEARCH_STALE_MS = 60_000

export function useInstrumentSearch(market: Market, query: string) {
  const q = query.trim()
  return useQuery({
    queryKey: marketKeys.search(market, q),
    queryFn: ({ signal }) =>
      apiFetch<Instrument[]>(routes.instruments.search, {
        query: { q, market, limit: INSTRUMENT_SEARCH_MAX },
        signal,
      }),
    enabled: q.length > 0,
    staleTime: SEARCH_STALE_MS,
    placeholderData: keepPreviousData,
  })
}
