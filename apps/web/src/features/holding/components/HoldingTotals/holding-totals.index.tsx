'use client'

import { formatMoney, formatPercent, formatRate, trendOf, type Totals } from '@snowball/calc'
import type { HoldingSummary } from '@snowball/contracts'

import { holdingMessages as m } from 'features/holding/lib/messages'

import * as S from './holding-totals.styled'

const timeFormat = new Intl.DateTimeFormat('ko-KR', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function ChangeLine({ totals, currency }: { totals: Totals; currency: 'KRW' | 'USD' }) {
  const trend = trendOf(totals.profit)
  return (
    <S.Change $trend={trend}>
      <span>{formatMoney(totals.profit, currency, { signed: true })}</span>
      <span>{totals.profitRate === null ? '-' : formatPercent(totals.profitRate)}</span>
    </S.Change>
  )
}

export function HoldingTotals({ summary }: { summary: HoldingSummary }) {
  const { totals, fx, missingQuotes, asOf } = summary
  const us = totals.US.krw ?? totals.US.usd
  const usCurrency = totals.US.krw ? 'KRW' : 'USD'

  return (
    <S.Wrapper aria-label={m.totals.value}>
      <S.Total>
        <S.Label>{m.totals.value}</S.Label>
        {totals.all ? (
          <>
            <S.Value>{formatMoney(totals.all.value, 'KRW')}</S.Value>
            <ChangeLine totals={totals.all} currency='KRW' />
          </>
        ) : (
          <S.Value>-</S.Value>
        )}
      </S.Total>
      <S.Markets>
        <S.Market>
          <S.Label as='dt'>{m.market.KR}</S.Label>
          {totals.KR.count === 0 ? (
            <S.MarketValue>-</S.MarketValue>
          ) : (
            <>
              <S.MarketValue>{formatMoney(totals.KR.value, 'KRW')}</S.MarketValue>
              <S.MarketChange $trend={trendOf(totals.KR.profit)}>
                {formatMoney(totals.KR.profit, 'KRW', { signed: true })}
              </S.MarketChange>
            </>
          )}
        </S.Market>
        <S.Market>
          <S.Label as='dt'>{m.market.US}</S.Label>
          {totals.US.count === 0 ? (
            <S.MarketValue>-</S.MarketValue>
          ) : (
            <>
              <S.MarketValue>{formatMoney(us.value, usCurrency)}</S.MarketValue>
              <S.MarketChange $trend={trendOf(us.profit)}>
                {formatMoney(us.profit, usCurrency, { signed: true })}
                {totals.US.krw &&
                  ` (${formatMoney(totals.US.usd.profit, 'USD', { signed: true })})`}
              </S.MarketChange>
            </>
          )}
        </S.Market>
      </S.Markets>
      <S.Notes>
        {missingQuotes > 0 && <S.Warning>{m.totals.missing(missingQuotes)}</S.Warning>}
        {totals.US.count > 0 && !fx && <S.Warning>{m.totals.needFx}</S.Warning>}
        {fx && (
          <p>
            {m.totals.fx(formatRate(fx.rate), fx.noticeDate)}
            {fx.source === 'fake' && ` · ${m.totals.exampleData}`}
          </p>
        )}
        <p>{m.totals.asOf(timeFormat.format(new Date(asOf)))}</p>
      </S.Notes>
    </S.Wrapper>
  )
}
