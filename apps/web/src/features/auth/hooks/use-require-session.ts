'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { useSession } from 'features/auth/components/SessionProvider/session-provider.index'
import { signInPath } from 'features/auth/lib/safe-next'

export function useRequireSession({ isLeaving = false }: { isLeaving?: boolean } = {}) {
  const session = useSession()
  const router = useRouter()

  useEffect(() => {
    if (isLeaving || session.status !== 'signedOut') return
    router.replace(signInPath(`${window.location.pathname}${window.location.search}`))
  }, [session.status, router, isLeaving])

  return session
}
