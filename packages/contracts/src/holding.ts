import { z } from 'zod'

import { instrumentSchema, quoteSchema } from './market.js'
import { usdKrwSchema } from './fx.js'
import {
  currencySchema,
  decimalOutput,
  isoDateTimeSchema,
  marketRules,
  marketSchema,
  priceString,
  quantitySchema,
  signedDecimalOutput,
  symbolSchema,
  textSchema,
  uuidSchema,
} from './primitives.js'

export const HOLDING_RULES = { maxCount: 50, memoMax: 40 } as const

const memoSchema = textSchema(HOLDING_RULES.memoMax)
  .nullable()
  .transform((memo) => memo || null)

export const createHoldingSchema = z
  .object({
    market: marketSchema,
    symbol: z.string().max(16),
    avgPrice: priceString(),
    quantity: quantitySchema,
    memo: memoSchema.default(null),
  })
  .superRefine(marketRules(['avgPrice']))

export const updateHoldingSchema = z
  .object({
    avgPrice: priceString().optional(),
    quantity: quantitySchema.optional(),
    memo: memoSchema.optional(),
  })
  .refine((patch) => Object.values(patch).some((value) => value !== undefined), {
    message: 'empty_patch',
  })

export const holdingIdSchema = z.object({ id: uuidSchema })

export const holdingSchema = z.object({
  id: uuidSchema,
  market: marketSchema,
  symbol: symbolSchema,
  avgPrice: decimalOutput,
  quantity: decimalOutput,
  memo: z.string().nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
})

const amountsSchema = z.object({
  cost: signedDecimalOutput,
  value: signedDecimalOutput.nullable(),
  profit: signedDecimalOutput.nullable(),
})

export const evaluationSchema = amountsSchema.extend({
  currency: currencySchema,
  profitRate: signedDecimalOutput.nullable(),
  krw: amountsSchema.nullable(),
})

export const totalsSchema = z.object({
  cost: signedDecimalOutput,
  value: signedDecimalOutput,
  profit: signedDecimalOutput,
  profitRate: signedDecimalOutput.nullable(),
})

const countsSchema = z.object({ count: z.number().int(), missing: z.number().int() })

export const holdingTotalsSchema = z.object({
  KR: totalsSchema.extend(countsSchema.shape),
  US: countsSchema.extend({ usd: totalsSchema, krw: totalsSchema.nullable() }),
  all: totalsSchema.nullable(),
  missing: z.number().int(),
})

export const holdingSummarySchema = z.object({
  items: z.array(
    z.object({
      holding: holdingSchema,
      instrument: instrumentSchema,
      quote: quoteSchema.nullable(),
      evaluation: evaluationSchema.nullable(),
    }),
  ),
  totals: holdingTotalsSchema,
  fx: usdKrwSchema.nullable(),
  missingQuotes: z.number().int(),
  asOf: isoDateTimeSchema,
})

export type CreateHolding = z.infer<typeof createHoldingSchema>
export type UpdateHolding = z.infer<typeof updateHoldingSchema>
export type Holding = z.infer<typeof holdingSchema>
export type HoldingEvaluation = z.infer<typeof evaluationSchema>
export type HoldingTotals = z.infer<typeof holdingTotalsSchema>
export type HoldingSummary = z.infer<typeof holdingSummarySchema>
