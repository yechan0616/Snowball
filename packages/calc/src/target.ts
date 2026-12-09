import { ROUND_UP, isDecimalString, toBig, toFixed, type DecimalString } from './decimal.js'
import { ratioOf } from './profit.js'
import { SCALE, currencyOf, type Currency, type Market } from './round.js'

type TargetInput = {
  market: Market
  quantity: DecimalString
  targetValue: DecimalString
  targetCurrency: Currency
  fxRate?: DecimalString | null
  price?: DecimalString | null
}

function toStockCurrency(
  targetValue: DecimalString,
  from: Currency,
  to: Currency,
  fxRate?: DecimalString | null,
) {
  if (from === to) return toBig(targetValue)
  if (!isDecimalString(fxRate) || toBig(fxRate).eq(0)) return null
  return from === 'KRW' ? toBig(targetValue).div(fxRate) : toBig(targetValue).times(fxRate)
}

export function requiredPrice({
  market,
  quantity,
  targetValue,
  targetCurrency,
  fxRate,
  price,
}: TargetInput) {
  if (!isDecimalString(quantity) || !isDecimalString(targetValue)) return null
  if (toBig(quantity).eq(0)) return null

  const currency = currencyOf(market)
  const target = toStockCurrency(targetValue, targetCurrency, currency, fxRate)
  if (!target) return null

  const required = toFixed(target.div(quantity), SCALE[currency].requiredPrice, ROUND_UP)
  const change = isDecimalString(price) ? ratioOf(toBig(required).minus(price), toBig(price)) : null

  return { currency, requiredPrice: required, changeFromPrice: change }
}
