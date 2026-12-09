import { isDecimalString, toBig, toFixed, type DecimalString } from './decimal.js'
import { ratioOf } from './profit.js'
import { SCALE, currencyOf, type Market } from './round.js'

export type PriceChange = {
  change: DecimalString | null
  changeRate: DecimalString | null
}

export function priceChange(
  market: Market,
  price: DecimalString,
  previousClose: DecimalString | null | undefined,
): PriceChange {
  if (!isDecimalString(price) || !isDecimalString(previousClose)) {
    return { change: null, changeRate: null }
  }
  const difference = toBig(price).minus(previousClose)
  return {
    change: toFixed(difference, SCALE[currencyOf(market)].price),
    changeRate: ratioOf(difference, toBig(previousClose)),
  }
}
