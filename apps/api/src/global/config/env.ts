import { z } from 'zod'

const DURATION_UNITS = { ms: 1, s: 1_000, m: 60_000, h: 3_600_000, d: 86_400_000 } as const

const boolean = z.enum(['true', 'false']).transform((value) => value === 'true')

const optionalSecret = z
  .string()
  .optional()
  .transform((value) => value || undefined)

const duration = z
  .string()
  .regex(/^\d+(ms|s|m|h|d)$/)
  .transform((value) => {
    const [, amount = '0', unit = 'ms'] = /^(\d+)(ms|s|m|h|d)$/.exec(value) ?? []
    return Number(amount) * DURATION_UNITS[unit as keyof typeof DURATION_UNITS]
  })

const trustProxy = z
  .string()
  .default('false')
  .transform((value) => {
    if (value === 'false') return false
    if (value === 'true') return true
    return /^\d+$/.test(value) ? Number(value) : value
  })

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//),
    APP_ORIGIN: z.url().default('http://localhost:3000'),
    TRUST_PROXY: trustProxy,
    SESSION_COOKIE_SECURE: boolean.default(false),
    GOOGLE_ENABLED: boolean.default(true),
    GOOGLE_CLIENT_IDS: z
      .string()
      .default('')
      .transform((value) =>
        value
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean),
      ),
    DEV_SIGN_IN_ENABLED: boolean.default(false),
    QUOTE_SOURCE: z.enum(['kis', 'fake']).default('fake'),
    INSTRUMENT_SOURCE: z.enum(['kis', 'fake']).default('fake'),
    FX_SOURCE: z.enum(['koreaexim', 'fake']).default('fake'),
    KIS_APP_KEY: optionalSecret,
    KIS_APP_SECRET: optionalSecret,
    KOREAEXIM_AUTH_KEY: optionalSecret,
    QUOTE_TTL: duration.default(10_000),
    FX_TTL: duration.default(600_000),
  })
  .superRefine((env, ctx) => {
    const fail = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message })
    const usesKis = env.QUOTE_SOURCE === 'kis' || env.INSTRUMENT_SOURCE === 'kis'

    if (env.GOOGLE_ENABLED && env.GOOGLE_CLIENT_IDS.length === 0) {
      fail('GOOGLE_CLIENT_IDS', 'required when GOOGLE_ENABLED=true')
    }
    if (usesKis && !(env.KIS_APP_KEY && env.KIS_APP_SECRET)) {
      fail('KIS_APP_KEY', 'KIS_APP_KEY and KIS_APP_SECRET are required for kis sources')
    }
    if (env.FX_SOURCE === 'koreaexim' && !env.KOREAEXIM_AUTH_KEY) {
      fail('KOREAEXIM_AUTH_KEY', 'required when FX_SOURCE=koreaexim')
    }
    if (env.NODE_ENV !== 'production') return
    if (env.DEV_SIGN_IN_ENABLED) fail('DEV_SIGN_IN_ENABLED', 'must be false in production')
    if (!env.SESSION_COOKIE_SECURE) fail('SESSION_COOKIE_SECURE', 'must be true in production')
    for (const key of ['QUOTE_SOURCE', 'INSTRUMENT_SOURCE', 'FX_SOURCE'] as const) {
      if (env[key] === 'fake') fail(key, 'fake sources are not allowed in production')
    }
  })

export type Env = z.infer<typeof envSchema>
