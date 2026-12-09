import { z } from 'zod'

import { compare, isDecimalString, scaleOf, type DecimalString } from '@snowball/calc'

export const marketSchema = z.enum(['KR', 'US'])
export type Market = z.infer<typeof marketSchema>

export const currencySchema = z.enum(['KRW', 'USD'])

export const symbolSchema = z.string().regex(/^[0-9A-Z][0-9A-Z.-]{0,15}$/)

export const isoDateTimeSchema = z.iso.datetime()

export const isoDateSchema = z.iso.date()

type DecimalOptions = {
  scale?: number
  min?: DecimalString
  max?: DecimalString
}

export const decimalString = ({ scale, min, max }: DecimalOptions = {}) =>
  z.string().superRefine((value, ctx) => {
    if (!isDecimalString(value)) {
      ctx.addIssue({ code: 'custom', message: 'invalid_decimal' })
      return
    }
    if (scale !== undefined && scaleOf(value) > scale) {
      ctx.addIssue({ code: 'custom', message: 'too_many_decimals' })
    }
    if (min !== undefined ? compare(value, min) < 0 : compare(value, '0') <= 0) {
      ctx.addIssue({ code: 'custom', message: 'too_small' })
    }
    if (max !== undefined && compare(value, max) > 0) {
      ctx.addIssue({ code: 'custom', message: 'too_big' })
    }
  })
