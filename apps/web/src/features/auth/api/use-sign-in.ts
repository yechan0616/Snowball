import { useMutation, useQueryClient } from '@tanstack/react-query'

import { routes, type Session, type SignIn, type SignUp } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

import { applySession } from './session-cache'

function useSessionMutation<T>(path: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: T) => apiFetch<Session>(path, { method: 'POST', body }),
    onSuccess: (session) => applySession(queryClient, session.user),
  })
}

export const useSignIn = () => useSessionMutation<SignIn>(routes.auth.signIn)

export const useSignUp = () => useSessionMutation<SignUp>(routes.auth.signUp)
