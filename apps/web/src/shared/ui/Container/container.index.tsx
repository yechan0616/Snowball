import * as S from './container.styled'

export function Container({ children }: { children: React.ReactNode }) {
  return <S.Wrapper>{children}</S.Wrapper>
}
