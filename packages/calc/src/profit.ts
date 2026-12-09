import { isDecimalString, toBig, toFixed, type Decimal, type DecimalString } from './decimal.js'
import { SCALE, currencyOf, type Currency, type Market } from './round.js'

export type Position = {
  market: Market
  avgPrice: DecimalString
  quantity: DecimalString
  price?: DecimalString | null
}

export type Amounts = {
  cost: DecimalString
  value: DecimalString | null
  profit: DecimalString | null
}

export type Evaluation = {
  currency: Currency
  cost: DecimalString
  value: DecimalString | null
  profit: DecimalString | null
  profitRate: DecimalString | null
  krw: Amounts | null
}

export type RawEvaluation = {
  cost: Decimal
  value: Decimal | null
  profit: Decimal | null
}

export function evaluateRaw({ avgPrice, quantity, price }: Position): RawEvaluation | null {
  if (!isDecimalString(avgPrice) || !isDecimalString(quantity)) return null

  const cost = toBig(avgPrice).times(quantity)
  if (!isDecimalString(price)) return { cost, value: null, profit: null }

  const value = toBig(price).times(quantity)
  return { cost, value, profit: value.minus(cost) }
}

export function ratioOf(numerator: Decimal | null, denominator: Decimal) {
  if (numerator === null || denominator.eq(0)) return null
  return toFixed(numerator.div(denominator), SCALE.ratio)
}

export function roundAmounts(raw: RawEvaluation, currency: Currency): Amounts {
  const scale = SCALE[currency].amount
  return {
    cost: toFixed(raw.cost, scale),
    value: raw.value && toFixed(raw.value, scale),
    profit: raw.profit && toFixed(raw.profit, scale),
  }
}

export function scaleRaw(raw: RawEvaluation, factor: DecimalString): RawEvaluation {
  return {
    cost: raw.cost.times(factor),
    value: raw.value && raw.value.times(factor),
    profit: raw.profit && raw.profit.times(factor),
  }
}

export function evaluate(position: Position & { fxRate?: DecimalString | null }) {
  const raw = evaluateRaw(position)
  if (!raw) return null

  const currency = currencyOf(position.market)
  const { fxRate } = position
  const hasKrw = position.market === 'US' && isDecimalString(fxRate)

  const evaluation: Evaluation = {
    currency,
    ...roundAmounts(raw, currency),
    profitRate: ratioOf(raw.profit, raw.cost),
    krw: hasKrw ? roundAmounts(scaleRaw(raw, fxRate), 'KRW') : null,
  }
  return evaluation
}
