import { isSignedDecimalString, toBig, toFixed, type DecimalString } from './decimal.js'
import { SCALE, type Currency, type Market } from './round.js'

const integerFormat = new Intl.NumberFormat('ko-KR')

type Parts = { negative: boolean; integer: string; fraction: string }

function split(value: DecimalString): Parts {
  const negative = value.startsWith('-')
  const [integer = '0', fraction = ''] = (negative ? value.slice(1) : value).split('.')
  return { negative, integer, fraction }
}

const isZero = ({ integer, fraction }: Parts) => /^0+$/.test(integer + fraction || '0')

const group = (integer: string) => integerFormat.format(BigInt(integer))

const signOf = (parts: Parts, signed: boolean) => {
  if (isZero(parts)) return ''
  if (parts.negative) return '-'
  return signed ? '+' : ''
}

const padFraction = (fraction: string, min: number) => fraction.padEnd(min, '0')

type MoneyOptions = { signed?: boolean }

export function formatMoney(value: DecimalString, currency: Currency, options: MoneyOptions = {}) {
  if (!isSignedDecimalString(value)) return '-'
  const parts = split(value)
  const sign = signOf(parts, options.signed ?? false)
  const integer = group(parts.integer)
  if (currency === 'KRW') {
    return `${sign}${integer}${parts.fraction ? `.${parts.fraction}` : ''}원`
  }
  return `${sign}$${integer}.${padFraction(parts.fraction, SCALE.USD.amount)}`
}

export function formatPercent(ratio: DecimalString) {
  if (!isSignedDecimalString(ratio)) return '-'
  const percent = toFixed(toBig(ratio).times(100), SCALE.percent)
  const parts = split(percent)
  return `${signOf(parts, true)}${group(parts.integer)}.${parts.fraction}%`
}

export function formatRate(fxRate: DecimalString) {
  if (!isSignedDecimalString(fxRate)) return '-'
  const { integer, fraction } = split(fxRate)
  return `${group(integer)}.${padFraction(fraction, SCALE.fxRate)}원`
}

export function formatQuantity(quantity: DecimalString) {
  if (!isSignedDecimalString(quantity)) return '-'
  const { integer, fraction } = split(quantity)
  const trimmed = fraction.replace(/0+$/, '')
  return trimmed ? `${group(integer)}.${trimmed}` : group(integer)
}

const US_SUB_DOLLAR_DIGITS = 4

export function formatPrice(value: DecimalString, market: Market) {
  if (!isSignedDecimalString(value)) return '-'
  if (market === 'KR') return formatMoney(value, 'KRW')

  const { integer, fraction } = split(value)
  const min = integer === '0' ? US_SUB_DOLLAR_DIGITS : SCALE.USD.amount
  return `$${group(integer)}.${padFraction(fraction, min)}`
}
