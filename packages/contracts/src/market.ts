import { z } from 'zod'

import {
  currencySchema,
  decimalOutput,
  exchangeSchema,
  isoDateTimeSchema,
  marketRules,
  marketSchema,
  signedDecimalOutput,
  symbolSchema,
  textSchema,
} from './primitives.js'

export const INSTRUMENT_SEARCH_MAX = 20

export const instrumentSchema = z.object({
  market: marketSchema,
  symbol: symbolSchema,
  exchange: exchangeSchema,
  name: z.string(),
  nameEn: z.string().nullable(),
  currency: currencySchema,
})

export const instrumentSearchQuerySchema = z.object({
  q: textSchema(30, 1),
  market: marketSchema.optional(),
  limit: z.coerce.number().int().min(1).max(INSTRUMENT_SEARCH_MAX).default(INSTRUMENT_SEARCH_MAX),
})

export const instrumentKeySchema = z
  .object({ market: marketSchema, symbol: z.string().max(16) })
  .superRefine(marketRules())

export const quoteSourceSchema = z.enum(['kis', 'fake'])

export const quoteSchema = z.object({
  market: marketSchema,
  symbol: symbolSchema,
  price: decimalOutput,
  previousClose: decimalOutput.nullable(),
  change: signedDecimalOutput.nullable(),
  changeRate: signedDecimalOutput.nullable(),
  currency: currencySchema,
  asOf: isoDateTimeSchema,
  stale: z.boolean(),
  source: quoteSourceSchema,
})

export type Instrument = z.infer<typeof instrumentSchema>
export type InstrumentSearchQuery = z.infer<typeof instrumentSearchQuerySchema>
export type InstrumentKey = z.infer<typeof instrumentKeySchema>
export type Quote = z.infer<typeof quoteSchema>
