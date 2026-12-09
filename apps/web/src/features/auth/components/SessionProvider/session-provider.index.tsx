'use client'

import { useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect } from 'react'

import type { Me } from '@snowball/contracts'

import { applySession } from 'features/auth/api/session-cache'
import { useMe } from 'features/auth/api/use-me'
import { ApiError } from 'shared/api/client'

type Session =
  | { status: 'loading'; user: null }
  | { status: 'signedOut'; user: null }
  | { status: 'signedIn'; user: Me }

const SessionContext = createContext<Session>({ status: 'loading', user: null })

const isUnauthorized = (error: unknown) => error instanceof ApiError && error.status === 401

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const me = useMe()

  useEffect(() => {
    const expire = () => applySession(queryClient, null)
    const unsubscribeQueries = queryClient.getQueryCache().subscribe((event) => {
      if (event.type === 'updated' && isUnauthorized(event.query.state.error)) expire()
    })
    const unsubscribeMutations = queryClient.getMutationCache().subscribe((event) => {
      if (event.type === 'updated' && isUnauthorized(event.mutation.state.error)) expire()
    })
    return () => {
      unsubscribeQueries()
      unsubscribeMutations()
    }
  }, [queryClient])

  const session: Session = me.data
    ? { status: 'signedIn', user: me.data }
    : { status: me.isPending ? 'loading' : 'signedOut', user: null }

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
}

export const useSession = () => useContext(SessionContext)
