import {
  ROUND_DOWN,
  isDecimalString,
  isSignedDecimalString,
  scaleOf,
  toBig,
  toFixed,
  type Decimal,
  type DecimalString,
} from './decimal.js'
import { SCALE, type Market } from './round.js'

const KR_TICKS: [limit: string, tick: string][] = [
  ['2000', '1'],
  ['5000', '5'],
  ['20000', '10'],
  ['50000', '50'],
  ['200000', '100'],
  ['500000', '500'],
]
const KR_TOP_TICK = '1000'

const US_SUB_DOLLAR_TICK = '0.0001'
const US_TICK = '0.01'

export const SLIDER = { min: '-0.5', max: '1', step: '0.005' } as const

function tickFor(market: Market, price: Decimal) {
  if (market === 'US') return price.lt(1) ? US_SUB_DOLLAR_TICK : US_TICK
  return KR_TICKS.find(([limit]) => price.lt(limit))?.[1] ?? KR_TOP_TICK
}

export function tickSize(market: Market, price: DecimalString) {
  if (!isDecimalString(price)) return null
  return tickFor(market, toBig(price))
}

function snap(market: Market, price: Decimal) {
  const tick = tickFor(market, price)
  const units = price.div(tick)
  const down = units.round(0, ROUND_DOWN)
  const nearest = units.minus(down).gt('0.5') ? down.plus(1) : down
  return toFixed(nearest.times(tick), scaleOf(tick))
}

export function snapToTick(market: Market, price: DecimalString) {
  if (!isDecimalString(price)) return null
  return snap(market, toBig(price))
}

const clampRatio = (ratio: Decimal) => {
  if (ratio.lt(SLIDER.min)) return toBig(SLIDER.min)
  if (ratio.gt(SLIDER.max)) return toBig(SLIDER.max)
  return ratio
}

export function sliderPrice(
  reference: DecimalString | null | undefined,
  ratio: DecimalString,
  market: Market,
) {
  if (!isDecimalString(reference) || !isSignedDecimalString(ratio)) return null
  const base = toBig(reference)
  if (base.eq(0)) return null
  return snap(market, base.times(clampRatio(toBig(ratio)).plus(1)))
}

export function sliderRatio(reference: DecimalString | null | undefined, price: DecimalString) {
  if (!isDecimalString(reference) || !isDecimalString(price)) return null
  const base = toBig(reference)
  if (base.eq(0)) return null
  return toFixed(clampRatio(toBig(price).div(base).minus(1)), SCALE.ratio)
}
