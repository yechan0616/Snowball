'use client'

import { compare, formatMoney, formatPercent, type Currency, type Evaluation } from '@snowball/calc'

import { calculatorMessages as m } from 'features/calculator/lib/messages'
import { Tabs } from 'shared/ui/Tabs/tabs.index'

import * as S from './result-panel.styled'

type ResultPanelProps = {
  evaluation: Evaluation | null
  currency: Currency
  canSwitchCurrency: boolean
  hasKrw: boolean
  onCurrencyChange: (currency: Currency) => void
  actions?: React.ReactNode
}

const CURRENCY_OPTIONS = [
  { value: 'KRW', label: m.currency.KRW },
  { value: 'USD', label: m.currency.USD },
] as const

const trendOf = (value: string | null) => {
  if (value === null) return 'flat'
  const sign = value.startsWith('-') ? -1 : compare(value, '0')
  if (sign > 0) return 'up'
  if (sign < 0) return 'down'
  return 'flat'
}

export function ResultPanel({
  evaluation,
  currency,
  canSwitchCurrency,
  hasKrw,
  onCurrencyChange,
  actions,
}: ResultPanelProps) {
  const showKrw = canSwitchCurrency && currency === 'KRW' && hasKrw
  const amounts = showKrw ? evaluation?.krw : evaluation
  const amountCurrency: Currency = showKrw ? 'KRW' : (evaluation?.currency ?? currency)
  const hasResult = Boolean(amounts && amounts.profit !== null && amounts.value !== null)

  return (
    <S.Wrapper aria-live='polite'>
      <S.Header>
        <S.Title>{m.result.title}</S.Title>
        {canSwitchCurrency && (
          <Tabs
            label={m.currency.label}
            options={CURRENCY_OPTIONS}
            value={currency}
            onChange={onCurrencyChange}
          />
        )}
      </S.Header>

      {!hasResult && <S.Empty>{m.result.empty}</S.Empty>}

      {hasResult && amounts && evaluation && (
        <>
          <dl>
            <S.Main>
              <S.Pair>
                <S.Label>{m.result.profit}</S.Label>
                <S.Profit $trend={trendOf(amounts.profit)}>
                  {formatMoney(amounts.profit ?? '', amountCurrency, { signed: true })}
                </S.Profit>
              </S.Pair>
              <S.Pair>
                <S.Label>{m.result.profitRate}</S.Label>
                <S.Rate $trend={trendOf(evaluation.profitRate)}>
                  {evaluation.profitRate === null ? '-' : formatPercent(evaluation.profitRate)}
                </S.Rate>
              </S.Pair>
            </S.Main>
          </dl>
          <S.Details>
            <S.Pair>
              <S.Label>{m.result.cost}</S.Label>
              <S.Value>{formatMoney(amounts.cost, amountCurrency)}</S.Value>
            </S.Pair>
            <S.Pair>
              <S.Label>{m.result.value}</S.Label>
              <S.Value>{formatMoney(amounts.value ?? '', amountCurrency)}</S.Value>
            </S.Pair>
          </S.Details>
        </>
      )}

      {showKrw && hasResult && <S.Note>{m.result.krwNote}</S.Note>}
      {canSwitchCurrency && currency === 'KRW' && !hasKrw && <S.Note>{m.result.needFx}</S.Note>}
      {hasResult && actions}
    </S.Wrapper>
  )
}
