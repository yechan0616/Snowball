import * as S from './text-input.styled'

type TextInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className' | 'style'> & {
  isInvalid?: boolean
}

export function TextInput({ isInvalid = false, ...props }: TextInputProps) {
  return <S.Input $isInvalid={isInvalid} aria-invalid={isInvalid || undefined} {...props} />
}
