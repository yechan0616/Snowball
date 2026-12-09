'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { evaluate, type Currency, type Market } from '@snowball/calc'
import { marketPriceIssues, type Instrument } from '@snowball/contracts'

import {
  CalculatorForm,
  CalculatorLayout,
  PriceSlider,
  ResultPanel,
  ShareActions,
  TargetField,
  buildShareSummary,
  calculatorMessages,
  fxRateIssues,
  issueMessage,
  quantityIssues,
  storeCurrency,
  targetValueIssues,
  toCalculatorSearch,
  useStoredCurrency,
  useUrlSync,
  type CalculatorInput,
} from 'features/calculator'
import { signInPath, useSession } from 'features/auth'
import { FxField, useRefreshUsdKrw, useUsdKrw } from 'features/fx'
import {
  HoldingAddButton,
  HoldingDialog,
  fetchHoldings,
  holdingMessages,
  useHoldingForm,
} from 'features/holding'
import { InstrumentSearch, QuoteLine, marketMessages, useQuote } from 'features/market'
import { env } from 'shared/lib/env'
import { Button } from 'shared/ui/Button/button.index'
import { Field } from 'shared/ui/Field/field.index'

type Draft = {
  instrument: Instrument | null
  avgPrice: string
  quantity: string
  price: string | null
  fxRate: string | null
  targetValue: string
}

const EMPTY_DRAFT: Draft = {
  instrument: null,
  avgPrice: '',
  quantity: '',
  price: null,
  fxRate: null,
  targetValue: '',
}

const validOrEmpty = (value: string, issues: string[]) => (issues.length === 0 ? value : '')

function priceLabelOf(hasQuote: boolean, isCurrentPrice: boolean) {
  if (!hasQuote) return undefined
  if (isCurrentPrice) return calculatorMessages.field.currentPrice
  return calculatorMessages.field.hopePrice
}

type CalculatorScreenProps = {
  initial: CalculatorInput
  initialInstrument: Instrument | null
  openAdd: boolean
}

export function CalculatorScreen({ initial, initialInstrument, openAdd }: CalculatorScreenProps) {
  const router = useRouter()
  const session = useSession()
  const holdingForm = useHoldingForm()
  const [isAdding, setIsAdding] = useState(openAdd)
  const [addStatus, setAddStatus] = useState<string | null>(null)
  const [market, setMarket] = useState<Market>(initial.market)
  const [drafts, setDrafts] = useState<Record<Market, Draft>>(() => ({
    US: EMPTY_DRAFT,
    KR: EMPTY_DRAFT,
    [initial.market]: {
      instrument: initialInstrument,
      avgPrice: initial.avgPrice,
      quantity: initial.quantity,
      price: initial.price || null,
      fxRate: initial.fxRate,
      targetValue: initial.targetValue,
    },
  }))
  const [chosenCurrency, setChosenCurrency] = useState<Currency | null>(initial.currency)
  const storedCurrency = useStoredCurrency()
  const currency = chosenCurrency ?? storedCurrency ?? 'KRW'

  const isUs = market === 'US'
  const draft = drafts[market]
  const fx = useUsdKrw(isUs)
  const refresh = useRefreshUsdKrw()
  const quote = useQuote(market, draft.instrument?.symbol ?? null)

  const price = draft.price ?? quote.data?.price ?? ''
  const isCurrentPrice = Boolean(quote.data && price === quote.data.price)
  const displayCurrency: Currency = isUs ? currency : 'KRW'
  const priceLabel = priceLabelOf(Boolean(quote.data), isCurrentPrice)

  const issues = {
    avgPrice: marketPriceIssues(market, 'avgPrice', draft.avgPrice),
    quantity: quantityIssues(draft.quantity),
    price: marketPriceIssues(market, 'price', price),
    target: targetValueIssues(draft.targetValue, displayCurrency),
  }
  const fxIssues = draft.fxRate === null ? [] : fxRateIssues(draft.fxRate)
  const fxRate =
    draft.fxRate === null ? (fx.data?.rate ?? null) : validOrEmpty(draft.fxRate, fxIssues)
  const valid = {
    avgPrice: validOrEmpty(draft.avgPrice, issues.avgPrice),
    quantity: validOrEmpty(draft.quantity, issues.quantity),
    price: validOrEmpty(price, issues.price),
  }

  const evaluation = evaluate({ market, ...valid, fxRate: isUs ? fxRate : null })
  const sliderReference = quote.data?.price ?? (valid.avgPrice || null)

  const urlInput: CalculatorInput = {
    market,
    symbol: draft.instrument?.symbol ?? null,
    avgPrice: draft.avgPrice,
    quantity: draft.quantity,
    price,
    fxRate: draft.fxRate,
    targetValue: draft.targetValue,
    currency: isUs ? (chosenCurrency ?? storedCurrency) : null,
  }
  useUrlSync(urlInput)

  const shareSummary = buildShareSummary({
    market,
    symbol: draft.instrument?.symbol ?? null,
    name: draft.instrument?.name ?? null,
    ...valid,
    fxRate: isUs ? fxRate : null,
    currency: displayCurrency,
  })

  const updateDraft = (patch: Partial<Draft>) =>
    setDrafts((current) => ({ ...current, [market]: { ...current[market], ...patch } }))

  const handleInstrumentSelect = (instrument: Instrument | null) => {
    if (instrument) updateDraft({ instrument, price: draft.price || null })
    else updateDraft({ instrument: null, price: price || null })
  }

  const canAdd = Boolean(draft.instrument && valid.avgPrice && valid.quantity)

  const handleAdd = () => {
    if (session.status === 'signedOut') {
      router.push(signInPath(`/?${toCalculatorSearch(urlInput)}&add=1`))
      return
    }
    holdingForm.reset()
    setAddStatus(null)
    setIsAdding(true)
  }

  const closeAdding = (status: string | null) => {
    holdingForm.reset()
    setIsAdding(false)
    setAddStatus(status)
  }

  const replaceExisting = async () => {
    const instrument = draft.instrument
    if (!instrument) return
    const existing = (await fetchHoldings()).find(
      (holding) => holding.market === market && holding.symbol === instrument.symbol,
    )
    if (!existing) return
    holdingForm.edit(
      existing,
      { avgPrice: valid.avgPrice, quantity: valid.quantity, memo: existing.memo ?? '' },
      () => closeAdding(holdingMessages.updated),
    )
  }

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
          values={{ avgPrice: draft.avgPrice, quantity: draft.quantity, price }}
          errors={{
            avgPrice: issueMessage(draft.avgPrice, issues.avgPrice),
            quantity: issueMessage(draft.quantity, issues.quantity),
            price: issueMessage(price, issues.price),
          }}
          onMarketChange={setMarket}
          onChange={(field, value) => updateDraft({ [field]: value })}
          onReset={() => updateDraft(EMPTY_DRAFT)}
          instrumentField={
            <Field
              id='instrument'
              label={marketMessages.search.label}
              aside={marketMessages.search.optional}
              hint={
                draft.instrument && (
                  <QuoteLine
                    quote={quote.data}
                    isLoading={quote.isPending}
                    isError={quote.isError}
                  />
                )
              }
            >
              <InstrumentSearch
                id='instrument'
                market={market}
                selected={draft.instrument}
                onSelect={handleInstrumentSelect}
              />
            </Field>
          }
          priceLabel={priceLabel}
          priceAside={
            quote.data &&
            !isCurrentPrice && (
              <Button variant='ghost' size='sm' onClick={() => updateDraft({ price: null })}>
                {calculatorMessages.useQuotePrice}
              </Button>
            )
          }
          priceExtra={
            sliderReference && (
              <PriceSlider
                market={market}
                reference={sliderReference}
                price={valid.price}
                onChange={(next) => updateDraft({ price: next })}
              />
            )
          }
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
          targetField={
            <TargetField
              key={market}
              market={market}
              currency={displayCurrency}
              quantity={valid.quantity}
              price={valid.price}
              fxRate={isUs ? fxRate : null}
              value={draft.targetValue}
              error={issueMessage(draft.targetValue, issues.target)}
              onChange={(value) => updateDraft({ targetValue: value })}
            />
          }
        />
      }
      result={
        <ResultPanel
          evaluation={evaluation}
          currency={displayCurrency}
          canSwitchCurrency={isUs}
          hasKrw={Boolean(evaluation?.krw)}
          onCurrencyChange={handleCurrencyChange}
          actions={
            <>
              {shareSummary && (
                <ShareActions
                  url={`${env.siteUrl}/?${toCalculatorSearch({ ...urlInput, currency: displayCurrency })}`}
                  title={calculatorMessages.share.title(urlInput.symbol)}
                  summary={shareSummary}
                />
              )}
              <HoldingAddButton disabled={!canAdd} status={addStatus} onClick={handleAdd} />
              {isAdding && session.status === 'signedIn' && draft.instrument && (
                <HoldingDialog
                  isOpen
                  mode='add'
                  market={market}
                  initial={{ avgPrice: valid.avgPrice, quantity: valid.quantity, memo: '' }}
                  errors={holdingForm.errors}
                  formError={holdingForm.formError}
                  isSaving={holdingForm.isSaving}
                  instrumentField={
                    <p>
                      {draft.instrument.name} · {draft.instrument.symbol}
                    </p>
                  }
                  extraAction={
                    holdingForm.isDuplicate && (
                      <Button variant='ghost' onClick={() => void replaceExisting()}>
                        {holdingMessages.replaceExisting}
                      </Button>
                    )
                  }
                  onSubmit={(holdingDraft) =>
                    holdingForm.add(market, draft.instrument?.symbol ?? null, holdingDraft, () =>
                      closeAdding(holdingMessages.added),
                    )
                  }
                  onClose={() => closeAdding(null)}
                />
              )}
            </>
          }
        />
      }
    />
  )
}
