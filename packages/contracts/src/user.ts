import { z } from 'zod'

import { isoDateTimeSchema, textSchema, uuidSchema } from './primitives.js'

export const USER_NAME_MAX = 20

export const meSchema = z.object({
  id: uuidSchema,
  name: z.string().nullable(),
  email: z.string().nullable(),
  createdAt: isoDateTimeSchema,
})

export const updateMeSchema = z.object({
  name: textSchema(USER_NAME_MAX, 1),
})

export type Me = z.infer<typeof meSchema>
export type UpdateMe = z.infer<typeof updateMeSchema>
