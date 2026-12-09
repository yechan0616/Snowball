import { z } from 'zod'

import {
  LIMITS,
  SCALE,
  compare,
  currencyOf,
  isDecimalString,
  scaleOf,
  type DecimalString,
  type Market,
} from '@snowball/calc'

export const marketSchema = z.enum(['KR', 'US'])

export const currencySchema = z.enum(['KRW', 'USD'])

export const exchangeSchema = z.enum(['KOSPI', 'KOSDAQ', 'NASDAQ', 'NYSE', 'AMEX'])

export const symbolSchema = z.string().regex(/^[0-9A-Z][0-9A-Z.-]{0,15}$/)

const SYMBOL_PATTERN: Record<Market, RegExp> = {
  KR: /^[0-9A-Z]{6}$/,
  US: /^[A-Z][A-Z0-9.-]{0,9}$/,
}

export const isoDateTimeSchema = z.iso.datetime()

export const isoDateSchema = z.iso.date()

export const uuidSchema = z.uuid()

type DecimalRules = {
  scale?: number
  min?: DecimalString
  max?: DecimalString
}

export function decimalIssues(value: unknown, { scale, min, max }: DecimalRules = {}) {
  if (!isDecimalString(value)) return ['invalid_decimal']
  const issues: string[] = []
  if (scale !== undefined && scaleOf(value) > scale) issues.push('too_many_decimals')
  if (min !== undefined ? compare(value, min) < 0 : compare(value, '0') <= 0) {
    issues.push('too_small')
  }
  if (max !== undefined && compare(value, max) > 0) issues.push('too_big')
  return issues
}

export const decimalString = (rules: DecimalRules = {}) =>
  z.string().superRefine((value, ctx) => {
    for (const message of decimalIssues(value, rules)) ctx.addIssue({ code: 'custom', message })
  })

export const signedDecimalOutput = z.string().regex(/^-?\d+(\.\d+)?$/)

export const decimalOutput = z.string().regex(/^\d+(\.\d+)?$/)

export const quantitySchema = decimalString({ scale: SCALE.quantity, max: LIMITS.quantity })

export const fxRateSchema = decimalString({
  scale: SCALE.fxRate,
  min: LIMITS.fxRate.min,
  max: LIMITS.fxRate.max,
})

export type PriceKind = 'price' | 'avgPrice'

const LOOSE_PRICE_RULES = { scale: SCALE.USD.price, max: LIMITS.KRW.price }

export const priceString = () => decimalString(LOOSE_PRICE_RULES)

export function marketPriceIssues(market: Market, kind: PriceKind, value: string) {
  const currency = currencyOf(market)
  return decimalIssues(value, { scale: SCALE[currency][kind], max: LIMITS[currency].price })
}

const stricterPriceIssues = (market: Market, kind: PriceKind, value: string) => {
  const loose = new Set(decimalIssues(value, LOOSE_PRICE_RULES))
  return marketPriceIssues(market, kind, value).filter((issue) => !loose.has(issue))
}

export const symbolIssues = (market: Market, symbol: string) =>
  SYMBOL_PATTERN[market].test(symbol) ? [] : ['invalid_symbol']

type MarketShaped = { market: Market; symbol?: string } & Partial<Record<PriceKind, string>>

export const marketRules =
  (prices: PriceKind[] = []) =>
  (value: MarketShaped, ctx: z.RefinementCtx) => {
    const report = (path: string, messages: string[]) => {
      for (const message of messages) ctx.addIssue({ code: 'custom', path: [path], message })
    }
    if (value.symbol !== undefined) report('symbol', symbolIssues(value.market, value.symbol))
    for (const kind of prices) {
      const price = value[kind]
      if (price !== undefined) report(kind, stricterPriceIssues(value.market, kind, price))
    }
  }

const CONTROL_CHARACTERS = /\p{Cc}/gu

export const cleanText = (value: string) => value.replace(CONTROL_CHARACTERS, '').trim()

export const textSchema = (max: number, min = 0) =>
  z.string().transform(cleanText).pipe(z.string().min(min).max(max))
