'use client'

import { useDevSignIn } from 'features/auth/api/use-sign-in'
import { authMessages as m } from 'features/auth/lib/messages'
import { env } from 'shared/lib/env'
import { Button } from 'shared/ui/Button/button.index'

const DEV_KEY = 'demo'

type DevSignInButtonProps = {
  onSignedIn: () => void
  onError: (error: unknown) => void
}

export function DevSignInButton({ onSignedIn, onError }: DevSignInButtonProps) {
  const signIn = useDevSignIn()
  if (!env.isDev) return null

  return (
    <Button
      onClick={() => signIn.mutate(DEV_KEY, { onSuccess: onSignedIn, onError })}
      disabled={signIn.isPending}
    >
      {signIn.isPending ? m.signingIn : m.devSignIn}
    </Button>
  )
}
