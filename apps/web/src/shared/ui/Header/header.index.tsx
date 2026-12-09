import { messages } from 'shared/lib/messages'

import * as S from './header.styled'

export function Header({ actions }: { actions?: React.ReactNode }) {
  return (
    <S.Wrapper>
      <S.Inner>
        <S.Brand href='/'>{messages.brand}</S.Brand>
        <S.Nav>
          <S.NavLink href='/'>{messages.nav.calculator}</S.NavLink>
          <S.NavLink href='/portfolio'>{messages.nav.portfolio}</S.NavLink>
          {actions}
        </S.Nav>
      </S.Inner>
    </S.Wrapper>
  )
}
