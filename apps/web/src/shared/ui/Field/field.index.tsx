import * as S from './field.styled'

type FieldProps = {
  id: string
  label: string
  aside?: React.ReactNode
  hint?: React.ReactNode
  error?: string | null
  children: React.ReactNode
}

export function Field({ id, label, aside, hint, error, children }: FieldProps) {
  return (
    <S.Wrapper>
      <S.Header>
        <S.Label htmlFor={id}>{label}</S.Label>
        {aside && <S.Aside>{aside}</S.Aside>}
      </S.Header>
      {children}
      {error && (
        <S.Message id={`${id}-message`} $tone='error' role='alert'>
          {error}
        </S.Message>
      )}
      {!error && hint && (
        <S.Message id={`${id}-message`} $tone='hint'>
          {hint}
        </S.Message>
      )}
    </S.Wrapper>
  )
}
