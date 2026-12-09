import Big from 'big.js'

export type DecimalString = string

type Decimal = InstanceType<typeof BigDecimal>

const DECIMAL_PATTERN = /^\d+(\.\d+)?$/
const SIGNED_DECIMAL_PATTERN = /^-?\d+(\.\d+)?$/

const BigDecimal = Big()
BigDecimal.DP = 20
BigDecimal.RM = Big.roundHalfUp
BigDecimal.NE = -1e6
BigDecimal.PE = 1e6

export const ROUND_HALF_UP = Big.roundHalfUp
export const ROUND_UP = Big.roundUp
export const ROUND_DOWN = Big.roundDown

export const isDecimalString = (value: unknown): value is DecimalString =>
  typeof value === 'string' && DECIMAL_PATTERN.test(value)

export const isSignedDecimalString = (value: unknown): value is DecimalString =>
  typeof value === 'string' && SIGNED_DECIMAL_PATTERN.test(value)

export const scaleOf = (value: DecimalString) => value.split('.')[1]?.length ?? 0

export const trimDecimal = (value: DecimalString) =>
  value.includes('.') ? value.replace(/\.?0+$/, '') : value

export const toBig = (value: DecimalString) => new BigDecimal(value)

export const ZERO = toBig('0')

export const compare = (a: DecimalString, b: DecimalString) => toBig(a).cmp(toBig(b))

export const toFixed = (value: Decimal, scale: number, mode: Big.RoundingMode = ROUND_HALF_UP) => {
  const fixed = value.round(scale, mode).toFixed(scale)
  return /^-0(\.0+)?$/.test(fixed) ? fixed.slice(1) : fixed
}

export type { Decimal }
