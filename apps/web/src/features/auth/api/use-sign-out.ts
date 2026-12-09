import { useMutation, useQueryClient } from '@tanstack/react-query'

import { routes } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { applySession } from './session-cache'

export function useSignOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiFetch<void>(routes.auth.signOut, { method: 'POST' }),
    onSettled: () => applySession(queryClient, null),
  })
}
