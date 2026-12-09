import {
  isDecimalString,
  isSignedDecimalString,
  toBig,
  toFixed,
  type DecimalString,
} from './decimal.js'
import { SCALE } from './round.js'

export function toKrw(usd: DecimalString, fxRate: DecimalString) {
  if (!isSignedDecimalString(usd) || !isDecimalString(fxRate)) return null
  return toFixed(toBig(usd).times(fxRate), SCALE.KRW.amount)
}

export function toUsd(krw: DecimalString, fxRate: DecimalString) {
  if (!isSignedDecimalString(krw) || !isDecimalString(fxRate)) return null
  const rate = toBig(fxRate)
  if (rate.eq(0)) return null
  return toFixed(toBig(krw).div(rate), SCALE.USD.amount)
}
