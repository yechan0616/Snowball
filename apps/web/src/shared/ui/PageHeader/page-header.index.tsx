import * as S from './page-header.styled'

export function PageHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <S.Header>
      <S.Title>{title}</S.Title>
      {action}
    </S.Header>
  )
}
