'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import { DevSignInButton, GoogleSignInButton, authMessages as m, useSession } from 'features/auth'
import { ApiError } from 'shared/api/client'
import { problemMessage } from 'shared/lib/messages'
import { AuthCard } from 'shared/ui/AuthCard/auth-card.index'

const messageOf = (error: unknown) =>
  error instanceof ApiError
    ? (m.problem[error.code] ?? problemMessage(error.code))
    : problemMessage('')

export function SignInScreen({ next }: { next: string }) {
  const router = useRouter()
  const session = useSession()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (session.status === 'signedIn') router.replace(next)
  }, [session.status, next, router])

  const handleSignedIn = useCallback(() => router.replace(next), [router, next])
  const handleError = useCallback((cause: unknown) => setError(messageOf(cause)), [])

  return (
    <AuthCard title={m.title} description={m.description} error={error}>
      <GoogleSignInButton onSignedIn={handleSignedIn} onError={handleError} />
      <DevSignInButton onSignedIn={handleSignedIn} onError={handleError} />
    </AuthCard>
  )
}
