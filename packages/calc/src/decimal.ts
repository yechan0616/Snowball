import Big from 'big.js'

export type DecimalString = string

const DECIMAL_PATTERN = /^\d+(\.\d+)?$/

const BigDecimal = Big()
BigDecimal.DP = 20
BigDecimal.RM = Big.roundHalfUp
BigDecimal.NE = -1e6
BigDecimal.PE = 1e6

export const isDecimalString = (value: string) => DECIMAL_PATTERN.test(value)

export const scaleOf = (value: DecimalString) => value.split('.')[1]?.length ?? 0

export const toBig = (value: DecimalString) => new BigDecimal(value)

export const compare = (a: DecimalString, b: DecimalString) => toBig(a).cmp(toBig(b))

export const toFixed = (value: Big, scale: number, mode = Big.roundHalfUp) => {
  const fixed = value.round(scale, mode).toFixed(scale)
  return /^-0(\.0+)?$/.test(fixed) ? fixed.slice(1) : fixed
}
