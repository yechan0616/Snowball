import * as S from './auth-card.styled'

type AuthCardProps = {
  title: string
  description?: string
  error?: string | null
  children: React.ReactNode
}

export function AuthCard({ title, description, error, children }: AuthCardProps) {
  return (
    <S.Card>
      <S.Title>{title}</S.Title>
      {description && <S.Description>{description}</S.Description>}
      <S.Body>{children}</S.Body>
      {error && <S.Error role='alert'>{error}</S.Error>}
    </S.Card>
  )
}
