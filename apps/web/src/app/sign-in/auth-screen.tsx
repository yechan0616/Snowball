'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect } from 'react'

import { AuthForm, authMessages as m, useSession } from 'features/auth'
import { AuthCard } from 'shared/ui/AuthCard/auth-card.index'

type AuthScreenProps = {
  mode: 'signIn' | 'signUp'
  next: string
}

export function AuthScreen({ mode, next }: AuthScreenProps) {
  const router = useRouter()
  const session = useSession()
  const texts = mode === 'signIn' ? m.signIn : m.signUp
  const switchPath = mode === 'signIn' ? '/sign-up' : '/sign-in'

  useEffect(() => {
    if (session.status === 'signedIn') router.replace(next)
  }, [session.status, next, router])

  const handleSignedIn = useCallback(() => router.replace(next), [router, next])

  return (
    <AuthCard title={texts.title} description={texts.description}>
      <AuthForm
        mode={mode}
        switchHref={`${switchPath}?next=${encodeURIComponent(next)}`}
        onSignedIn={handleSignedIn}
      />
    </AuthCard>
  )
}
