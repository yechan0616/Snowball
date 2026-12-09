'use client'

import Script from 'next/script'
import { useCallback, useRef, useState } from 'react'

import { fetchNonce, useGoogleSignIn } from 'features/auth/api/use-sign-in'
import { authMessages as m } from 'features/auth/lib/messages'
import { env } from 'shared/lib/env'

import * as S from './google-sign-in-button.styled'

const GIS_SRC = 'https://accounts.google.com/gsi/client'
const BUTTON_WIDTH = 320

type GoogleSignInButtonProps = {
  onSignedIn: () => void
  onError: (error: unknown) => void
}

export function GoogleSignInButton({ onSignedIn, onError }: GoogleSignInButtonProps) {
  const slotRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const signIn = useGoogleSignIn()

  const setUp = useCallback(async () => {
    const google = window.google
    const slot = slotRef.current
    if (!google || !slot) return
    try {
      const { nonce } = await fetchNonce()
      google.accounts.id.initialize({
        client_id: env.googleClientId,
        nonce,
        ux_mode: 'popup',
        auto_select: false,
        callback: ({ credential }) =>
          signIn.mutate({ credential, nonce }, { onSuccess: onSignedIn, onError }),
      })
      google.accounts.id.renderButton(slot, {
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
        width: BUTTON_WIDTH,
        locale: 'ko',
      })
      setState('ready')
    } catch (error) {
      setState('failed')
      onError(error)
    }
  }, [signIn, onSignedIn, onError])

  if (!env.googleClientId) return <S.Message>{m.googleUnconfigured}</S.Message>

  return (
    <S.Wrapper>
      <Script
        src={GIS_SRC}
        strategy='afterInteractive'
        onReady={() => void setUp()}
        onError={() => setState('failed')}
      />
      <S.Slot ref={slotRef} />
      {state === 'loading' && <S.Message>{m.googleLoading}</S.Message>}
      {state === 'failed' && <S.Message>{m.googleFailed}</S.Message>}
      {signIn.isPending && <S.Message>{m.signingIn}</S.Message>}
    </S.Wrapper>
  )
}
