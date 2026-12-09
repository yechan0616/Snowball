import { randomUUID } from 'node:crypto'

import type { NestExpressApplication } from '@nestjs/platform-express'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { inject } from 'vitest'

import { PASSWORD_COST, hashPassword } from 'domain/auth/password'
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
import { MutableClock } from './support/mutable-clock'
import { ProbeController } from './support/probe.controller'

export const CSRF_TOKEN = 'test-csrf-token'
export const TEST_PASSWORD = 'correct horse battery'

type TestAppOptions = {
  env?: Record<string, string>
}

export async function createTestApp({ env = {} }: TestAppOptions = {}) {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_URL: inject('databaseUrl'),
    AUTH_RATE_LIMIT_PER_MINUTE: '1000',
    ...env,
  })
  const clock = new MutableClock()
  const quotes = new FakeQuoteSource(clock)
  const fx = new FakeFxSource(clock)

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
    .compile()

  const app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false })
  configureApp(app, config)
  await app.init()

  const http = () => request(app.getHttpServer())
  const withCsrf = <T extends request.Test>(test: T, cookies: string[] = []) =>
    test
      .set('Cookie', [`XSRF-TOKEN=${CSRF_TOKEN}`, ...cookies].join('; '))
      .set('X-XSRF-TOKEN', CSRF_TOKEN)

  const asUser = async (name = 'Tester', password = TEST_PASSWORD) => {
    const db = app.get<Database>(DB)
    const email = `${randomUUID()}@test.snowball`
    const passwordHash = await hashPassword(password, PASSWORD_COST.test)
    const { user, token } = await db.transaction(async (tx) => {
      const created = await app.get(UserService).create({ email, passwordHash, name }, tx)
      if (!created) throw new Error('Test user email collided')
      const session = await app.get(SessionService).create(created.id, tx)
      return { user: created, token: session.token }
    })
    const sessionCookie = `snowball_session=${token}`
    return {
      userId: user.id,
      email,
      password,
      token,
      get: (path: string) => http().get(path).set('Cookie', sessionCookie),
      write: (method: 'post' | 'patch' | 'put' | 'delete', path: string) =>
        withCsrf(http()[method](path), [sessionCookie]),
    }
  }

  return { app, clock, quotes, fx, http, withCsrf, asUser }
}

export type TestApp = Awaited<ReturnType<typeof createTestApp>>
