'use client'

import {
  SLIDER,
  formatPercent,
  formatPrice,
  sliderPrice,
  sliderRatio,
  type Market,
} from '@snowball/calc'

import { calculatorMessages as m } from 'features/calculator/lib/messages'

import * as S from './price-slider.styled'

type PriceSliderProps = {
  market: Market
  reference: string
  price: string
  onChange: (price: string) => void
}

const MIN = Number(SLIDER.min)
const MAX = Number(SLIDER.max)
const STEP = Number(SLIDER.step)
const ZERO_AT = (-MIN / (MAX - MIN)) * 100

export function PriceSlider({ market, reference, price, onChange }: PriceSliderProps) {
  const ratio = sliderRatio(reference, price) ?? '0'

  const handleChange = (value: string) => {
    const next = sliderPrice(reference, value, market)
    if (next) onChange(next)
  }

  return (
    <S.Wrapper>
      <S.Header>
        <span>{m.slider.hint(formatPrice(reference, market))}</span>
        <S.Value htmlFor='price-slider'>{formatPercent(ratio)}</S.Value>
      </S.Header>
      <S.Range
        id='price-slider'
        type='range'
        aria-label={m.slider.label}
        aria-valuetext={`${formatPrice(price || reference, market)} · ${formatPercent(ratio)}`}
        min={MIN}
        max={MAX}
        step={STEP}
        value={Number(ratio)}
        onChange={(event) => handleChange(event.target.value)}
      />
      <S.Scale aria-hidden>
        <S.Tick $at={0} $align='start'>
          −50%
        </S.Tick>
        <S.Tick $at={ZERO_AT} $align='center'>
          0%
        </S.Tick>
        <S.Tick $at={100} $align='end'>
          +100%
        </S.Tick>
      </S.Scale>
    </S.Wrapper>
  )
}
