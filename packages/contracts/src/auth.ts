import { z } from 'zod'

import { isoDateTimeSchema, textSchema } from './primitives.js'
import { USER_NAME_MAX, meSchema } from './user.js'

export const PASSWORD_RULES = { min: 8, max: 128 } as const
const EMAIL_MAX = 254

export const emailSchema = z.string().trim().toLowerCase().max(EMAIL_MAX).pipe(z.email())

export const passwordSchema = z.string().min(PASSWORD_RULES.min).max(PASSWORD_RULES.max)

export const signUpSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    name: textSchema(USER_NAME_MAX).nullable().default(null),
  })
  .refine((body) => body.password.toLowerCase() !== body.email, {
    path: ['password'],
    message: 'same_as_email',
  })

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(PASSWORD_RULES.max),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(PASSWORD_RULES.max),
    newPassword: passwordSchema,
  })
  .refine((body) => body.newPassword !== body.currentPassword, {
    path: ['newPassword'],
    message: 'same_as_current',
  })

export const sessionSchema = z.object({
  user: meSchema,
  expiresAt: isoDateTimeSchema,
})

export type SignUp = z.infer<typeof signUpSchema>
export type SignIn = z.infer<typeof signInSchema>
export type ChangePassword = z.infer<typeof changePasswordSchema>
export type Session = z.infer<typeof sessionSchema>
