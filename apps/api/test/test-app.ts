import { Test } from '@nestjs/testing'
import type { NestExpressApplication } from '@nestjs/platform-express'
import request from 'supertest'
import { inject } from 'vitest'

import { FakeFxSource } from 'domain/fx/client/fake-fx-source'
import { FX_SOURCE } from 'domain/fx/client/fx-source'
import { FakeQuoteSource } from 'domain/market/client/fake-quote-source'
import { QUOTE_SOURCE } from 'domain/market/client/quote-source'
import { APP_CONFIG, loadConfig } from 'global/config/app-config'
import { configureApp } from 'global/http/configure-app'
import { Clock } from 'global/time/clock'

import { AppModule } from '../src/app.module'
import { MutableClock } from './support/mutable-clock'
import { ProbeController } from './support/probe.controller'

export const CSRF_TOKEN = 'test-csrf-token'

export async function createTestApp() {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_URL: inject('databaseUrl'),
    GOOGLE_ENABLED: 'false',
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
  const withCsrf = <T extends request.Test>(test: T) =>
    test.set('Cookie', `XSRF-TOKEN=${CSRF_TOKEN}`).set('X-XSRF-TOKEN', CSRF_TOKEN)

  return { app, clock, quotes, fx, http, withCsrf }
}

export type TestApp = Awaited<ReturnType<typeof createTestApp>>
