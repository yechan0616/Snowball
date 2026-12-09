import { useMutation, useQueryClient } from '@tanstack/react-query'

import { routes, type UsdKrw } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { fxKeys } from './keys'

export function useRefreshUsdKrw() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiFetch<UsdKrw>(routes.fx.usdKrwRefresh, { method: 'POST' }),
    onSuccess: (fx) => queryClient.setQueryData(fxKeys.usdKrw(), fx),
  })
}
