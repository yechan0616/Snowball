import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { problemDetailsSchema, usdKrwSchema } from '@snowball/contracts'

import { createTestApp, type TestApp } from './test-app'

const MINUTE = 60_000
const ISOLATE_MS = 21 * MINUTE

let t: TestApp

beforeAll(async () => {
  t = await createTestApp()
})

afterAll(async () => {
  await t.app.close()
})

beforeEach(() => {
  t.clock.advance(ISOLATE_MS)
  t.fx.reset()
})

const refresh = () => t.withCsrf(t.http().post('/api/v1/fx/usd-krw/refresh'))

describe('환율 조회', () => {
  it('USD/KRW 매매기준율과 고시일·출처를 준다', async () => {
    t.fx.set('1380.50', '2026-12-09')

    const res = await t.http().get('/api/v1/fx/usd-krw').expect(200)

    expect(usdKrwSchema.parse(res.body)).toEqual({
      rate: '1380.50',
      noticeDate: '2026-12-09',
      source: 'fake',
      fetchedAt: t.clock.now().toISOString(),
      stale: false,
    })
    expect(res.headers['cache-control']).toBe('no-cache')
  })

  it('10분 안에는 소스를 다시 부르지 않는다', async () => {
    await t.http().get('/api/v1/fx/usd-krw').expect(200)
    t.clock.advance(10 * MINUTE - 1)
    await t.http().get('/api/v1/fx/usd-krw').expect(200)

    expect(t.fx.calls).toBe(1)

    t.clock.advance(1)
    await t.http().get('/api/v1/fx/usd-krw').expect(200)
    expect(t.fx.calls).toBe(2)
  })

  it('소스가 실패하면 10분 안의 이전 값을 stale로 주고, 없으면 503이다', async () => {
    t.fx.set('1380.50', '2026-12-09')
    await t.http().get('/api/v1/fx/usd-krw').expect(200)
    t.fx.fail()
    t.clock.advance(10 * MINUTE)

    const stale = await t.http().get('/api/v1/fx/usd-krw').expect(200)
    expect(stale.body).toMatchObject({ rate: '1380.50', stale: true })

    t.clock.advance(10 * MINUTE)
    const gone = await t.http().get('/api/v1/fx/usd-krw').expect(503)
    expect(problemDetailsSchema.parse(gone.body).code).toBe('FX_UNAVAILABLE')
  })
})

describe('환율 새로고침', () => {
  it('캐시를 건너뛰고 새 값을 받는다', async () => {
    t.fx.set('1380.50', '2026-12-09')
    await t.http().get('/api/v1/fx/usd-krw').expect(200)
    t.fx.set('1382.00', '2026-12-09')

    const res = await refresh().expect(200)

    expect(res.body).toMatchObject({ rate: '1382.00', stale: false })
    const after = await t.http().get('/api/v1/fx/usd-krw').expect(200)
    expect(after.body.rate).toBe('1382.00')
  })

  it('10분에 한 번만 된다 (원본과 같은 제한)', async () => {
    await refresh().expect(200)
    t.clock.advance(4 * MINUTE)

    const res = await refresh().expect(429)

    const problem = problemDetailsSchema.parse(res.body)
    expect(problem.code).toBe('FX_REFRESH_TOO_SOON')
    expect(problem.retryAfterSeconds).toBe(360)
    expect(res.headers['retry-after']).toBe('360')

    t.clock.advance(6 * MINUTE)
    await refresh().expect(200)
  })

  it('새로고침이 실패하면 이전 값을 stale로 주고 제한 시간을 쓰지 않는다', async () => {
    await t.http().get('/api/v1/fx/usd-krw').expect(200)
    t.fx.fail()

    const res = await refresh().expect(200)
    expect(res.body.stale).toBe(true)

    t.fx.set('1390.00', '2026-12-09')
    const retry = await refresh().expect(200)
    expect(retry.body).toMatchObject({ rate: '1390.00', stale: false })
  })

  it('CSRF 토큰 없이는 403이다', async () => {
    const res = await t.http().post('/api/v1/fx/usd-krw/refresh').expect(403)

    expect(problemDetailsSchema.parse(res.body).code).toBe('CSRF_TOKEN_INVALID')
  })
})
