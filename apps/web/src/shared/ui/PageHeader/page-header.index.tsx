import * as S from './page-header.styled'

type PageHeaderProps = {
  title: string
  description?: string
  action?: React.ReactNode
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <S.Header>
      <S.TitleRow>
        <S.Title>{title}</S.Title>
        {action}
      </S.TitleRow>
      {description && <S.Description>{description}</S.Description>}
    </S.Header>
  )
}
