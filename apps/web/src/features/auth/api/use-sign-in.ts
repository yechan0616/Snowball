import { useMutation, useQueryClient } from '@tanstack/react-query'

import { routes, type Nonce, type Session } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { applySession } from './session-cache'

export const fetchNonce = () => apiFetch<Nonce>(routes.auth.googleNonce, { method: 'POST' })

function useSessionMutation<T>(mutationFn: (input: T) => Promise<Session>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (session) => applySession(queryClient, session.user),
  })
}

export function useGoogleSignIn() {
  return useSessionMutation((body: { credential: string; nonce: string }) =>
    apiFetch<Session>(routes.auth.google, { method: 'POST', body }),
  )
}

export function useDevSignIn() {
  return useSessionMutation((key: string) =>
    apiFetch<Session>(routes.auth.dev, { method: 'POST', body: { key } }),
  )
}
