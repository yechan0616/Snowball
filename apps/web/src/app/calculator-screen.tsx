'use client'

import { useState } from 'react'

import { evaluate, type Currency, type Market } from '@snowball/calc'
import { marketPriceIssues } from '@snowball/contracts'

import {
  CalculatorForm,
  CalculatorLayout,
  ResultPanel,
  calculatorMessages,
  fxRateIssues,
  issueMessage,
  quantityIssues,
  storeCurrency,
  useStoredCurrency,
  useUrlSync,
  type CalculatorFields,
  type CalculatorInput,
} from 'features/calculator'
import { FxField, useRefreshUsdKrw, useUsdKrw } from 'features/fx'

type Draft = CalculatorFields & { fxRate: string | null }

const EMPTY_DRAFT: Draft = { avgPrice: '', quantity: '', price: '', fxRate: null }
const validOrEmpty = (value: string, issues: string[]) => (issues.length === 0 ? value : '')

export function CalculatorScreen({ initial }: { initial: CalculatorInput }) {
  const [market, setMarket] = useState<Market>(initial.market)
  const [drafts, setDrafts] = useState<Record<Market, Draft>>(() => ({
    US: EMPTY_DRAFT,
    KR: EMPTY_DRAFT,
    [initial.market]: {
      avgPrice: initial.avgPrice,
      quantity: initial.quantity,
      price: initial.price,
      fxRate: initial.fxRate,
    },
  }))
  const [chosenCurrency, setChosenCurrency] = useState<Currency | null>(initial.currency)
  const storedCurrency = useStoredCurrency()
  const currency = chosenCurrency ?? storedCurrency ?? 'KRW'

  const isUs = market === 'US'
  const fx = useUsdKrw(isUs)
  const refresh = useRefreshUsdKrw()
  const draft = drafts[market]

  const issues = {
    avgPrice: marketPriceIssues(market, 'avgPrice', draft.avgPrice),
    quantity: quantityIssues(draft.quantity),
    price: marketPriceIssues(market, 'price', draft.price),
  }
  const fxIssues = draft.fxRate === null ? [] : fxRateIssues(draft.fxRate)
  const fxRate =
    draft.fxRate === null ? (fx.data?.rate ?? null) : validOrEmpty(draft.fxRate, fxIssues)

  const evaluation = evaluate({
    market,
    avgPrice: validOrEmpty(draft.avgPrice, issues.avgPrice),
    quantity: validOrEmpty(draft.quantity, issues.quantity),
    price: validOrEmpty(draft.price, issues.price),
    fxRate: isUs ? fxRate : null,
  })

  useUrlSync({
    market,
    symbol: market === initial.market ? initial.symbol : null,
    avgPrice: draft.avgPrice,
    quantity: draft.quantity,
    price: draft.price,
    fxRate: draft.fxRate,
    targetValue: market === initial.market ? initial.targetValue : '',
    currency: isUs ? (chosenCurrency ?? storedCurrency) : null,
  })

  const updateDraft = (patch: Partial<Draft>) =>
    setDrafts((current) => ({ ...current, [market]: { ...current[market], ...patch } }))

  const handleCurrencyChange = (next: Currency) => {
    setChosenCurrency(next)
    storeCurrency(next)
  }

  const fxError =
    draft.fxRate !== null && issueMessage(draft.fxRate, fxIssues)
      ? calculatorMessages.issue.fxRange
      : null

  return (
    <CalculatorLayout
      form={
        <CalculatorForm
          market={market}
          values={draft}
          errors={{
            avgPrice: issueMessage(draft.avgPrice, issues.avgPrice),
            quantity: issueMessage(draft.quantity, issues.quantity),
            price: issueMessage(draft.price, issues.price),
          }}
          onMarketChange={setMarket}
          onChange={(field, value) => updateDraft({ [field]: value })}
          onReset={() => updateDraft(EMPTY_DRAFT)}
          fxField={
            isUs && (
              <FxField
                id='fxRate'
                auto={fx.data}
                isLoading={fx.isPending}
                isError={fx.isError}
                manual={draft.fxRate}
                error={fxError}
                onManualChange={(value) => updateDraft({ fxRate: value })}
                onRefresh={() => refresh.mutate()}
                isRefreshing={refresh.isPending}
                refreshError={refresh.error}
              />
            )
          }
        />
      }
      result={
        <ResultPanel
          evaluation={evaluation}
          currency={isUs ? currency : 'KRW'}
          canSwitchCurrency={isUs}
          hasKrw={Boolean(evaluation?.krw)}
          onCurrencyChange={handleCurrencyChange}
        />
      }
    />
  )
}
