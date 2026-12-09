import { messages } from 'shared/lib/messages'

import * as S from './footer.styled'

const ORIGINAL_URL = 'https://github.com/apwlq/StockYield'

export function Footer() {
  return (
    <S.Wrapper>
      <p>{messages.footer.disclaimer}</p>
      <a href={ORIGINAL_URL} target='_blank' rel='noopener noreferrer'>
        {messages.footer.original}
      </a>
    </S.Wrapper>
  )
}
