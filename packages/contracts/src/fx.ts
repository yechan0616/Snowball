import { z } from 'zod'

import { decimalOutput, isoDateSchema, isoDateTimeSchema } from './primitives.js'

export const fxSourceSchema = z.enum(['koreaexim', 'fake'])

export const usdKrwSchema = z.object({
  rate: decimalOutput,
  noticeDate: isoDateSchema,
  source: fxSourceSchema,
  fetchedAt: isoDateTimeSchema,
  stale: z.boolean(),
})

export type UsdKrw = z.infer<typeof usdKrwSchema>
