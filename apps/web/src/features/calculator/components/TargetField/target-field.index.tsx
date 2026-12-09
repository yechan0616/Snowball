'use client'

import { useState } from 'react'

import {
  SCALE,
  compare,
  formatPercent,
  formatPrice,
  requiredPrice,
  type Currency,
  type Market,
} from '@snowball/calc'

import { calculatorMessages as m } from 'features/calculator/lib/messages'
import { Button } from 'shared/ui/Button/button.index'
import { DecimalInput } from 'shared/ui/DecimalInput/decimal-input.index'
import { Field } from 'shared/ui/Field/field.index'

import * as S from './target-field.styled'

type TargetFieldProps = {
  market: Market
  currency: Currency
  quantity: string
  price: string
  fxRate: string | null
  value: string
  error: string | null
  onChange: (value: string) => void
}

export function TargetField({
  market,
  currency,
  quantity,
  price,
  fxRate,
  value,
  error,
  onChange,
}: TargetFieldProps) {
  const [isOpen, setIsOpen] = useState(value !== '')

  if (!isOpen) {
    return (
      <Button variant='secondary' onClick={() => setIsOpen(true)}>
        {m.target.open}
      </Button>
    )
  }

  const result =
    value && !error
      ? requiredPrice({
          market,
          quantity,
          targetValue: value,
          targetCurrency: currency,
          fxRate,
          price,
        })
      : null

  const note = () => {
    if (!quantity) return m.target.needQuantity
    if (!result?.changeFromPrice) return null
    if (compare(result.changeFromPrice.replace('-', ''), '0') === 0) return m.target.reached
    if (result.changeFromPrice.startsWith('-')) return m.target.reached
    return m.target.rise(formatPercent(result.changeFromPrice))
  }

  return (
    <S.Wrapper>
      <Field
        id='targetValue'
        label={m.target.label}
        error={error}
        aside={
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              onChange('')
              setIsOpen(false)
            }}
          >
            {m.target.close}
          </Button>
        }
      >
        <DecimalInput
          id='targetValue'
          value={value}
          scale={SCALE[currency].amount}
          isInvalid={Boolean(error)}
          hasMessage={Boolean(error)}
          onChange={onChange}
          {...(currency === 'USD' ? { prefix: m.unit.USD } : { unit: m.unit.KRW })}
        />
      </Field>
      {result && (
        <S.Result>
          <S.Label>{m.target.required}</S.Label>
          <S.Value>{formatPrice(result.requiredPrice, market)}</S.Value>
        </S.Result>
      )}
      {note() && <S.Note>{note()}</S.Note>}
    </S.Wrapper>
  )
}
