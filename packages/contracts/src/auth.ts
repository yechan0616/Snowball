import { z } from 'zod'

import { isoDateTimeSchema } from './primitives.js'
import { meSchema } from './user.js'

const CREDENTIAL_MAX = 4096
const NONCE_MAX = 128

export const nonceSchema = z.object({
  nonce: z.string(),
  expiresAt: isoDateTimeSchema,
})

export const googleSignInSchema = z.object({
  credential: z.string().min(1).max(CREDENTIAL_MAX),
  nonce: z.string().min(1).max(NONCE_MAX),
})

export const devSignInSchema = z.object({
  key: z.string().regex(/^[a-z0-9-]{1,40}$/),
})

export const sessionSchema = z.object({
  user: meSchema,
  expiresAt: isoDateTimeSchema,
  isNewUser: z.boolean(),
})

export type Nonce = z.infer<typeof nonceSchema>
export type GoogleSignIn = z.infer<typeof googleSignInSchema>
export type DevSignIn = z.infer<typeof devSignInSchema>
export type Session = z.infer<typeof sessionSchema>
