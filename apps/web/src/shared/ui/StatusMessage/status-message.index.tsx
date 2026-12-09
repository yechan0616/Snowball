import * as S from './status-message.styled'

type StatusMessageProps = {
  message: string
  children?: React.ReactNode
}

export function StatusMessage({ message, children }: StatusMessageProps) {
  return (
    <S.Wrapper role='status'>
      <p>{message}</p>
      {children}
    </S.Wrapper>
  )
}
