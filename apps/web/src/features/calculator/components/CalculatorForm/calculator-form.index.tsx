'use client'

import { SCALE, currencyOf, type Market } from '@snowball/calc'

import { calculatorMessages as m } from 'features/calculator/lib/messages'
import { Button } from 'shared/ui/Button/button.index'
import { DecimalInput } from 'shared/ui/DecimalInput/decimal-input.index'
import { Field } from 'shared/ui/Field/field.index'
import { Tabs } from 'shared/ui/Tabs/tabs.index'

import * as S from './calculator-form.styled'

export type CalculatorFields = {
  avgPrice: string
  quantity: string
  price: string
}

type FieldName = keyof CalculatorFields

type CalculatorFormProps = {
  market: Market
  values: CalculatorFields
  errors: Record<FieldName, string | null>
  onMarketChange: (market: Market) => void
  onChange: (field: FieldName, value: string) => void
  onReset: () => void
  instrumentField?: React.ReactNode
  priceLabel?: string
  priceAside?: React.ReactNode
  priceExtra?: React.ReactNode
  fxField?: React.ReactNode
  targetField?: React.ReactNode
}

const MARKET_OPTIONS = [
  { value: 'US', label: m.market.US },
  { value: 'KR', label: m.market.KR },
] as const

export function CalculatorForm({
  market,
  values,
  errors,
  onMarketChange,
  onChange,
  onReset,
  instrumentField,
  priceLabel,
  priceAside,
  priceExtra,
  fxField,
  targetField,
}: CalculatorFormProps) {
  const currency = currencyOf(market)
  const moneyUnit = currency === 'USD' ? { prefix: m.unit.USD } : { unit: m.unit.KRW }

  const priceInput = (field: 'avgPrice' | 'price') => (
    <Field
      id={field}
      label={field === 'price' ? (priceLabel ?? m.field.price) : m.field.avgPrice}
      aside={field === 'price' ? priceAside : undefined}
      error={errors[field]}
    >
      <DecimalInput
        id={field}
        value={values[field]}
        scale={SCALE[currency][field]}
        placeholder={m.placeholder[market][field]}
        isInvalid={Boolean(errors[field])}
        hasMessage={Boolean(errors[field])}
        onChange={(value) => onChange(field, value)}
        {...moneyUnit}
      />
    </Field>
  )

  return (
    <>
      <Tabs
        label={m.market.label}
        options={MARKET_OPTIONS}
        value={market}
        onChange={onMarketChange}
      />
      <S.Fields>
        {instrumentField}
        {priceInput('avgPrice')}
        <Field id='quantity' label={m.field.quantity} error={errors.quantity}>
          <DecimalInput
            id='quantity'
            value={values.quantity}
            scale={SCALE.quantity}
            placeholder={m.placeholder.quantity}
            unit={m.unit.quantity}
            isInvalid={Boolean(errors.quantity)}
            hasMessage={Boolean(errors.quantity)}
            onChange={(value) => onChange('quantity', value)}
          />
        </Field>
        {priceInput('price')}
        {priceExtra}
        {fxField}
        {targetField}
      </S.Fields>
      <S.Footer>
        <Button variant='ghost' size='sm' onClick={onReset}>
          {m.reset}
        </Button>
      </S.Footer>
    </>
  )
}
