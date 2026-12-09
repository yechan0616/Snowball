import { envSchema } from './env'

export const APP_CONFIG = Symbol('APP_CONFIG')

export function loadConfig(source: Record<string, string | undefined>) {
  const parsed = envSchema.safeParse(source)
  if (!parsed.success) {
    const problems = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    throw new Error(`Invalid environment:\n${problems.join('\n')}`)
  }
  const env = parsed.data

  return {
    nodeEnv: env.NODE_ENV,
    isProduction: env.NODE_ENV === 'production',
    port: env.PORT,
    databaseUrl: env.DATABASE_URL,
    appOrigin: env.APP_ORIGIN,
    trustProxy: env.TRUST_PROXY,
    session: { cookieSecure: env.SESSION_COOKIE_SECURE },
    google: { enabled: env.GOOGLE_ENABLED, clientIds: env.GOOGLE_CLIENT_IDS },
    devSignIn: { enabled: env.DEV_SIGN_IN_ENABLED },
    sources: { quote: env.QUOTE_SOURCE, instrument: env.INSTRUMENT_SOURCE, fx: env.FX_SOURCE },
    kis: { appKey: env.KIS_APP_KEY, appSecret: env.KIS_APP_SECRET },
    koreaExim: { authKey: env.KOREAEXIM_AUTH_KEY },
    cache: { quoteTtlMs: env.QUOTE_TTL, fxTtlMs: env.FX_TTL },
  }
}

export type AppConfig = ReturnType<typeof loadConfig>
