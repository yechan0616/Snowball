'use client'

import {
  formatMoney,
  formatPercent,
  formatPrice,
  formatQuantity,
  trendOf,
  type Market,
} from '@snowball/calc'
import type { HoldingSummary } from '@snowball/contracts'

import { holdingMessages as m } from 'features/holding/lib/messages'

import * as S from './holding-list.styled'

export type HoldingItem = HoldingSummary['items'][number]

type HoldingListProps = {
  items: HoldingItem[]
  onSelect: (item: HoldingItem) => void
}

const MARKETS: Market[] = ['KR', 'US']

function HoldingRow({ item, onSelect }: { item: HoldingItem; onSelect: () => void }) {
  const { holding, instrument, quote, evaluation } = item
  const profit = evaluation?.profit ?? null
  const trend = trendOf(profit)

  return (
    <li>
      <S.Row type='button' onClick={onSelect}>
        <S.Left>
          <S.Name>{instrument.name}</S.Name>
          <S.Meta>
            {holding.symbol} · {m.row.quantity(formatQuantity(holding.quantity))} ·{' '}
            {formatPrice(holding.avgPrice, holding.market)}
          </S.Meta>
        </S.Left>
        <S.Right>
          {profit === null || !evaluation ? (
            <S.Small>{m.row.noQuote}</S.Small>
          ) : (
            <>
              <S.Profit $trend={trend}>
                {formatMoney(profit, evaluation.currency, { signed: true })}
              </S.Profit>
              <S.Small $trend={trend}>
                {evaluation.profitRate === null ? '-' : formatPercent(evaluation.profitRate)}
              </S.Small>
            </>
          )}
          {quote && (
            <S.Small>
              {formatPrice(quote.price, quote.market)}
              {quote.changeRate !== null && ` ${formatPercent(quote.changeRate)}`}
            </S.Small>
          )}
        </S.Right>
      </S.Row>
    </li>
  )
}

export function HoldingList({ items, onSelect }: HoldingListProps) {
  return (
    <S.Groups>
      {MARKETS.map((market) => {
        const group = items.filter((item) => item.holding.market === market)
        if (group.length === 0) return null
        return (
          <S.Group key={market} aria-label={m.market[market]}>
            <S.GroupTitle>{m.market[market]}</S.GroupTitle>
            <S.List>
              {group.map((item) => (
                <HoldingRow key={item.holding.id} item={item} onSelect={() => onSelect(item)} />
              ))}
            </S.List>
          </S.Group>
        )
      })}
    </S.Groups>
  )
}
