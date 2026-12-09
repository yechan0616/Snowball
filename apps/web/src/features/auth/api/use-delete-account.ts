import { useMutation, useQueryClient } from '@tanstack/react-query'

import { routes } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { applySession } from './session-cache'

export function useDeleteAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiFetch<void>(routes.me, { method: 'DELETE' }),
    onSuccess: () => applySession(queryClient, null),
  })
}
