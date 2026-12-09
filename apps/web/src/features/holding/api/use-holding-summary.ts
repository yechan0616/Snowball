import { useQuery } from '@tanstack/react-query'

import { routes, type HoldingSummary } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { holdingKeys } from './keys'

export const QUOTE_REFRESH_MS = 15_000

export function useHoldingSummary(enabled = true) {
  return useQuery({
    queryKey: holdingKeys.summary(),
    queryFn: ({ signal }) => apiFetch<HoldingSummary>(routes.holdings.summary, { signal }),
    refetchInterval: QUOTE_REFRESH_MS,
    refetchIntervalInBackground: false,
    enabled,
  })
}
