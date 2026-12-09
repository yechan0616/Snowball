import { useMutation, useQueryClient } from '@tanstack/react-query'

import { routes, type Me } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { authKeys } from './keys'

export function useUpdateName() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (name: string) => apiFetch<Me>(routes.me, { method: 'PATCH', body: { name } }),
    onSuccess: (me) => queryClient.setQueryData(authKeys.me(), me),
  })
}
