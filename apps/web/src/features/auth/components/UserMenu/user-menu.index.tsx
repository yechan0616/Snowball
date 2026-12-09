'use client'

import { useRouter } from 'next/navigation'

import { authMessages as m } from 'features/auth/lib/messages'
import { signInPath } from 'features/auth/lib/safe-next'

import { useSession } from '../SessionProvider/session-provider.index'

import * as S from './user-menu.styled'

export function UserMenu() {
  const session = useSession()
  const router = useRouter()

  if (session.status === 'loading') return <S.Placeholder aria-hidden />

  if (session.status === 'signedOut') {
    return (
      <S.Item
        href='/sign-in'
        onClick={(event) => {
          event.preventDefault()
          router.push(signInPath(`${window.location.pathname}${window.location.search}`))
        }}
      >
        {m.signInLink}
      </S.Item>
    )
  }

  return <S.Item href='/account'>{session.user.name ?? m.accountFallback}</S.Item>
}
