import { calculatorMessages } from 'features/calculator/lib/messages'

import * as S from './calculator-layout.styled'

type CalculatorLayoutProps = {
  form: React.ReactNode
  result: React.ReactNode
}

export function CalculatorLayout({ form, result }: CalculatorLayoutProps) {
  return (
    <S.Wrapper>
      <S.Header>
        <S.Title>{calculatorMessages.title}</S.Title>
        <S.Description>{calculatorMessages.description}</S.Description>
      </S.Header>
      <S.Columns>
        <S.Form aria-label={calculatorMessages.title}>{form}</S.Form>
        <S.Result aria-label={calculatorMessages.result.title}>{result}</S.Result>
      </S.Columns>
    </S.Wrapper>
  )
}
