import { calculatorMessages as m } from 'features/calculator/lib/messages'
import type { ShareSummary } from 'features/calculator/lib/share-summary'
import { messages } from 'shared/lib/messages'

import * as S from './result-card.styled'

type ResultCardProps = {
  summary: ShareSummary
  madeAt: string
  ref?: React.Ref<HTMLDivElement>
}

export function ResultCard({ summary, madeAt, ref }: ResultCardProps) {
  return (
    <S.Card ref={ref}>
      <S.Top>
        <S.Name>{summary.name ?? summary.symbol ?? m.card.noSymbol}</S.Name>
        {summary.name && summary.symbol && <S.Symbol>{summary.symbol}</S.Symbol>}
        <S.Profit $trend={summary.trend}>{summary.profit}</S.Profit>
        <S.Rate $trend={summary.trend}>{summary.profitRate}</S.Rate>
      </S.Top>
      <S.Rows>
        <S.Label>{m.result.cost}</S.Label>
        <S.Value>{summary.cost}</S.Value>
        <S.Label>{m.result.value}</S.Label>
        <S.Value>{summary.value}</S.Value>
        <S.Label>{m.card.avgToPrice}</S.Label>
        <S.Value>
          {summary.avgPrice} → {summary.price}
        </S.Value>
        <S.Label>{m.card.quantity}</S.Label>
        <S.Value>{summary.quantity}</S.Value>
        {summary.fxRate && (
          <>
            <S.Label>{m.card.fxRate}</S.Label>
            <S.Value>{summary.fxRate}</S.Value>
          </>
        )}
      </S.Rows>
      <S.Footer>
        <div>
          <div>{m.card.madeAt(madeAt)}</div>
          <div>{m.card.disclaimer}</div>
        </div>
        <S.Brand>{messages.brand}</S.Brand>
      </S.Footer>
    </S.Card>
  )
}
