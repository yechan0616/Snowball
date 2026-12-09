import { useMutation, useQueryClient } from '@tanstack/react-query'

import { routes, type CreateHolding, type Holding, type UpdateHolding } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { holdingKeys } from './keys'

function useInvalidateHoldings() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: holdingKeys.all() })
}

export function useCreateHolding() {
  const invalidate = useInvalidateHoldings()
  return useMutation({
    mutationFn: (body: CreateHolding) =>
      apiFetch<Holding>(routes.holdings.list, { method: 'POST', body }),
    onSuccess: invalidate,
  })
}

export function useUpdateHolding() {
  const invalidate = useInvalidateHoldings()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: UpdateHolding }) =>
      apiFetch<Holding>(routes.holdings.byId(id), { method: 'PATCH', body: patch }),
    onSuccess: invalidate,
  })
}

export function useDeleteHolding() {
  const invalidate = useInvalidateHoldings()
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(routes.holdings.byId(id), { method: 'DELETE' }),
    onSuccess: invalidate,
  })
}

export const fetchHoldings = () => apiFetch<Holding[]>(routes.holdings.list)
