'use client'

import { usePathname } from 'next/navigation'

import { messages } from 'shared/lib/messages'

import * as S from './header.styled'

const LINKS = [
  { href: '/', label: messages.nav.calculator },
  { href: '/portfolio', label: messages.nav.portfolio },
] as const

export function Header({ actions }: { actions?: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <S.Wrapper>
      <S.Inner>
        <S.Brand href='/'>{messages.brand}</S.Brand>
        <S.Nav>
          {LINKS.map((link) => (
            <S.NavLink key={link.href} href={link.href} $isActive={pathname === link.href}>
              {link.label}
            </S.NavLink>
          ))}
          {actions}
        </S.Nav>
      </S.Inner>
    </S.Wrapper>
  )
}
