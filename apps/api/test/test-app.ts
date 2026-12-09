import { randomUUID } from 'node:crypto'

import type { NestExpressApplication } from '@nestjs/platform-express'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { inject } from 'vitest'

import { GOOGLE_ID_TOKEN_VERIFIER } from 'domain/auth/client/google-id-token-verifier'
import { GoogleJwksVerifier } from 'domain/auth/client/google-jwks-verifier'
import { SessionService } from 'domain/auth/session.service'
import { FakeFxSource } from 'domain/fx/client/fake-fx-source'
import { FX_SOURCE } from 'domain/fx/client/fx-source'
import { FakeQuoteSource } from 'domain/market/client/fake-quote-source'
import { QUOTE_SOURCE } from 'domain/market/client/quote-source'
import { UserService } from 'domain/user/user.service'
import { APP_CONFIG, loadConfig } from 'global/config/app-config'
import { DB, type Database } from 'global/db/db.module'
import { configureApp } from 'global/http/configure-app'
import { Clock } from 'global/time/clock'

import { AppModule } from '../src/app.module'
import { TEST_GOOGLE_CLIENT_ID, createGoogleIdentity } from './support/google-identity'
import { MutableClock } from './support/mutable-clock'
import { ProbeController } from './support/probe.controller'

export const CSRF_TOKEN = 'test-csrf-token'

type TestAppOptions = {
  env?: Record<string, string>
}

export async function createTestApp({ env = {} }: TestAppOptions = {}) {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_URL: inject('databaseUrl'),
    GOOGLE_ENABLED: 'true',
    GOOGLE_CLIENT_IDS: TEST_GOOGLE_CLIENT_ID,
    ...env,
  })
  const clock = new MutableClock()
  const quotes = new FakeQuoteSource(clock)
  const fx = new FakeFxSource(clock)
  const google = await createGoogleIdentity(clock)

  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
    controllers: [ProbeController],
  })
    .overrideProvider(APP_CONFIG)
    .useValue(config)
    .overrideProvider(Clock)
    .useValue(clock)
    .overrideProvider(QUOTE_SOURCE)
    .useValue(quotes)
    .overrideProvider(FX_SOURCE)
    .useValue(fx)
    .overrideProvider(GOOGLE_ID_TOKEN_VERIFIER)
    .useValue(new GoogleJwksVerifier(google.keys, config.google.clientIds, clock))
    .compile()

  const app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false })
  configureApp(app, config)
  await app.init()

  const http = () => request(app.getHttpServer())
  const withCsrf = <T extends request.Test>(test: T, cookies: string[] = []) =>
    test
      .set('Cookie', [`XSRF-TOKEN=${CSRF_TOKEN}`, ...cookies].join('; '))
      .set('X-XSRF-TOKEN', CSRF_TOKEN)

  const asUser = async (name = 'Tester') => {
    const db = app.get<Database>(DB)
    const { user, token } = await db.transaction(async (tx) => {
      const created = await app
        .get(UserService)
        .findOrCreateByGoogle({ sub: `test:${randomUUID()}`, email: null, name }, tx)
      const session = await app.get(SessionService).create(created.user.id, tx)
      return { user: created.user, token: session.token }
    })
    const sessionCookie = `snowball_session=${token}`
    return {
      userId: user.id,
      token,
      get: (path: string) => http().get(path).set('Cookie', sessionCookie),
      write: (method: 'post' | 'patch' | 'put' | 'delete', path: string) =>
        withCsrf(http()[method](path), [sessionCookie]),
    }
  }

  return { app, clock, quotes, fx, google, http, withCsrf, asUser }
}

export type TestApp = Awaited<ReturnType<typeof createTestApp>>
