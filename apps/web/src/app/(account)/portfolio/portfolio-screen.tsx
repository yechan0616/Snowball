'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { Instrument, Market } from '@snowball/contracts'

import { useRequireSession } from 'features/auth'
import { calculatorMessages, toCalculatorSearch } from 'features/calculator'
import {
  HoldingDialog,
  HoldingList,
  HoldingTotals,
  holdingMessages as m,
  useHoldingForm,
  useHoldingSummary,
  type HoldingItem,
} from 'features/holding'
import { InstrumentSearch } from 'features/market'
import { messages } from 'shared/lib/messages'
import { Button } from 'shared/ui/Button/button.index'
import { FadeIn } from 'shared/ui/FadeIn/fade-in.index'
import { Field } from 'shared/ui/Field/field.index'
import { PageHeader } from 'shared/ui/PageHeader/page-header.index'
import { StatusMessage } from 'shared/ui/StatusMessage/status-message.index'
import { Stack } from 'shared/ui/Stack/stack.index'
import { Tabs } from 'shared/ui/Tabs/tabs.index'

const EMPTY_DRAFT = { avgPrice: '', quantity: '', memo: '' }
const MARKET_OPTIONS = [
  { value: 'US', label: calculatorMessages.market.US },
  { value: 'KR', label: calculatorMessages.market.KR },
] as const

type DialogState = { mode: 'add'; key: number } | { mode: 'edit'; item: HoldingItem } | null

export function PortfolioScreen() {
  const router = useRouter()
  const session = useRequireSession()
  const summary = useHoldingSummary(session.status === 'signedIn')
  const form = useHoldingForm()
  const [dialog, setDialog] = useState<DialogState>(null)
  const [addMarket, setAddMarket] = useState<Market>('US')
  const [addInstrument, setAddInstrument] = useState<Instrument | null>(null)

  const close = () => {
    form.reset()
    setDialog(null)
  }

  const openAdd = () => {
    form.reset()
    setAddInstrument(null)
    setDialog({ mode: 'add', key: Date.now() })
  }

  if (session.status !== 'signedIn' || summary.isPending) {
    return <StatusMessage message={m.loading} />
  }
  if (summary.isError) {
    return (
      <StatusMessage message={m.failed}>
        <Button onClick={() => void summary.refetch()}>{messages.retry}</Button>
      </StatusMessage>
    )
  }

  const { items } = summary.data

  return (
    <Stack>
      <FadeIn>
        <PageHeader
          title={m.title}
          action={
            <Button variant='primary' size='sm' onClick={openAdd}>
              {m.add}
            </Button>
          }
        />
      </FadeIn>
      {items.length === 0 ? (
        <FadeIn index={1}>
          <StatusMessage message={m.empty}>
            <p>{m.emptyHint}</p>
          </StatusMessage>
        </FadeIn>
      ) : (
        <>
          <FadeIn index={1}>
            <HoldingTotals summary={summary.data} />
          </FadeIn>
          <FadeIn index={2}>
            <HoldingList
              items={items}
              onSelect={(item) => {
                form.reset()
                setDialog({ mode: 'edit', item })
              }}
            />
          </FadeIn>
        </>
      )}

      {dialog?.mode === 'add' && (
        <HoldingDialog
          key={dialog.key}
          isOpen
          mode='add'
          market={addMarket}
          initial={EMPTY_DRAFT}
          errors={form.errors}
          formError={form.formError}
          isSaving={form.isSaving}
          instrumentField={
            <Field id='holding-instrument' label={m.dialog.instrument}>
              <Tabs
                label={calculatorMessages.market.label}
                options={MARKET_OPTIONS}
                value={addMarket}
                onChange={(market) => {
                  setAddMarket(market)
                  setAddInstrument(null)
                }}
              />
              <InstrumentSearch
                id='holding-instrument'
                market={addMarket}
                selected={addInstrument}
                onSelect={setAddInstrument}
              />
            </Field>
          }
          onSubmit={(draft) => form.add(addMarket, addInstrument?.symbol ?? null, draft, close)}
          onClose={close}
        />
      )}

      {dialog?.mode === 'edit' && (
        <HoldingDialog
          key={dialog.item.holding.id}
          isOpen
          mode='edit'
          market={dialog.item.holding.market}
          initial={{
            avgPrice: dialog.item.holding.avgPrice,
            quantity: dialog.item.holding.quantity,
            memo: dialog.item.holding.memo ?? '',
          }}
          errors={form.errors}
          formError={form.formError}
          isSaving={form.isSaving}
          instrumentField={
            <Field id='holding-instrument' label={m.dialog.instrument}>
              <p>
                {dialog.item.instrument.name} · {dialog.item.holding.symbol}
              </p>
            </Field>
          }
          extraAction={
            <Button
              variant='ghost'
              onClick={() => {
                const { holding } = dialog.item
                router.push(
                  `/?${toCalculatorSearch({
                    market: holding.market,
                    symbol: holding.symbol,
                    avgPrice: holding.avgPrice,
                    quantity: holding.quantity,
                    price: '',
                    fxRate: null,
                    targetValue: '',
                    currency: null,
                  })}`,
                )
              }}
            >
              {m.dialog.openInCalculator}
            </Button>
          }
          onSubmit={(draft) => form.edit(dialog.item.holding, draft, close)}
          onDelete={() => form.destroy(dialog.item.holding.id, close)}
          onClose={close}
        />
      )}
    </Stack>
  )
}
