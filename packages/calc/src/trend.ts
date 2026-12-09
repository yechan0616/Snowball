import { isSignedDecimalString, toBig, type DecimalString } from './decimal.js'

export type Trend = 'up' | 'down' | 'flat'

export function trendOf(value: DecimalString | null | undefined): Trend {
  if (!isSignedDecimalString(value)) return 'flat'
  const sign = toBig(value).cmp(0)
  if (sign > 0) return 'up'
  if (sign < 0) return 'down'
  return 'flat'
}
