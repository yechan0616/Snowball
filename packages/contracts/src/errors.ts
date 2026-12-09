import { z } from 'zod'

export const ERROR_STATUS = {
  INVALID_INPUT: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  CSRF_TOKEN_INVALID: 403,
  RESOURCE_NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
  AUTH_INVALID_CREDENTIALS: 401,
  AUTH_EMAIL_TAKEN: 409,
  AUTH_CURRENT_PASSWORD_INCORRECT: 400,
  USER_NAME_INVALID: 400,
  INSTRUMENT_NOT_FOUND: 404,
  QUOTE_UNAVAILABLE: 503,
  FX_UNAVAILABLE: 503,
  FX_REFRESH_TOO_SOON: 429,
  HOLDING_NOT_FOUND: 404,
  HOLDING_DUPLICATE: 409,
  HOLDING_LIMIT_REACHED: 409,
} as const

export type ErrorCode = keyof typeof ERROR_STATUS

export const errorCodes = Object.keys(ERROR_STATUS) as [ErrorCode, ...ErrorCode[]]

export const problemDetailsSchema = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string(),
  instance: z.string(),
  code: z.enum(errorCodes),
  timestamp: z.iso.datetime(),
  errors: z.array(z.object({ field: z.string(), reason: z.string() })).optional(),
  retryAfterSeconds: z.number().int().optional(),
})

export type ProblemDetails = z.infer<typeof problemDetailsSchema>
