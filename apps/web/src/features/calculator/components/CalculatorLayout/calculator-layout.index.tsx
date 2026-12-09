import { calculatorMessages } from 'features/calculator/lib/messages'
import { FadeIn } from 'shared/ui/FadeIn/fade-in.index'

import * as S from './calculator-layout.styled'

type CalculatorLayoutProps = {
  form: React.ReactNode
  result: React.ReactNode
}

export function CalculatorLayout({ form, result }: CalculatorLayoutProps) {
  return (
    <S.Wrapper>
      <FadeIn>
        <S.Header>
          <S.Title>{calculatorMessages.title}</S.Title>
          <S.Description>{calculatorMessages.description}</S.Description>
        </S.Header>
      </FadeIn>
      <FadeIn index={1}>
        <S.Form aria-label={calculatorMessages.title}>{form}</S.Form>
      </FadeIn>
      <FadeIn index={2}>
        <S.Result aria-label={calculatorMessages.result.title}>{result}</S.Result>
      </FadeIn>
    </S.Wrapper>
  )
}
