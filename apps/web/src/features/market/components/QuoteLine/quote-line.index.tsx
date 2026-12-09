import { formatPercent, formatPrice } from '@snowball/calc'
import type { Quote } from '@snowball/contracts'

import { marketMessages as m } from 'features/market/lib/messages'

import * as S from './quote-line.styled'

type QuoteLineProps = {
  quote: Quote | undefined
  isLoading: boolean
  isError: boolean
}

const trendOf = (rate: string | null) => {
  if (rate === null || /^0(\.0+)?$/.test(rate)) return 'flat'
  return rate.startsWith('-') ? 'down' : 'up'
}

const ARROW = { up: '▲', down: '▼', flat: '' } as const

export function QuoteLine({ quote, isLoading, isError }: QuoteLineProps) {
  if (!quote) {
    if (isLoading) return <S.Wrapper>{m.quote.loading}</S.Wrapper>
    if (isError) return <S.Wrapper>{m.quote.failed}</S.Wrapper>
    return null
  }

  const trend = trendOf(quote.changeRate)
  return (
    <S.Wrapper>
      <S.Price>{formatPrice(quote.price, quote.market)}</S.Price>
      {quote.changeRate !== null && (
        <S.Change $trend={trend}>
          {ARROW[trend]} {formatPercent(quote.changeRate)}
        </S.Change>
      )}
      <span>{m.quote.source(quote)}</span>
      {quote.source === 'kis' && <span>{m.quote.delayed}</span>}
      {quote.stale && <S.Warning>{m.quote.stale}</S.Warning>}
    </S.Wrapper>
  )
}
