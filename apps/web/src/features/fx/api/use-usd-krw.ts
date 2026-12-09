import { useQuery } from '@tanstack/react-query'

import { routes, type UsdKrw } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { fxKeys } from './keys'

const FX_STALE_MS = 10 * 60 * 1000

export function useUsdKrw(enabled = true) {
  return useQuery({
    queryKey: fxKeys.usdKrw(),
    queryFn: ({ signal }) => apiFetch<UsdKrw>(routes.fx.usdKrw, { signal }),
    staleTime: FX_STALE_MS,
    enabled,
  })
}
