import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { instrumentSchema, problemDetailsSchema, quoteSchema } from '@snowball/contracts'

import { createTestApp, type TestApp } from './test-app'

let t: TestApp

beforeAll(async () => {
  t = await createTestApp()
})

afterAll(async () => {
  await t.app.close()
})

beforeEach(() => {
  t.quotes.reset()
  t.clock.reset()
})

const codeOf = (body: unknown) => problemDetailsSchema.parse(body).code

const TTL_MS = 10_000
const STALE_LIMIT_MS = 10 * 60 * 1000

describe('종목 검색', () => {
  it('기동할 때 빈 종목 테이블을 가짜 소스로 채운다', async () => {
    const res = await t.http().get('/api/v1/instruments').query({ q: 'AAPL' }).expect(200)

    expect(instrumentSchema.array().parse(res.body)[0]).toEqual({
      market: 'US',
      symbol: 'AAPL',
      exchange: 'NASDAQ',
      name: 'Apple',
      nameEn: 'Apple Inc.',
      currency: 'USD',
    })
  })

  it('한글 이름 일부로 찾는다', async () => {
    const res = await t.http().get('/api/v1/instruments').query({ q: '삼성' }).expect(200)

    expect(res.body.map((item: { symbol: string }) => item.symbol)).toEqual([
      '005930',
      '005935',
      '207940',
    ])
  })

  it('코드가 정확히 같은 종목이 먼저, 앞부분이 같은 종목이 다음이다', async () => {
    const res = await t.http().get('/api/v1/instruments').query({ q: '00593' }).expect(200)

    expect(res.body.map((item: { symbol: string }) => item.symbol)).toEqual(['005930', '005935'])
    const exact = await t.http().get('/api/v1/instruments').query({ q: '005935' })
    expect(exact.body[0].symbol).toBe('005935')
  })

  it('영문 이름은 대소문자를 가리지 않고 시장으로 거를 수 있다', async () => {
    const res = await t
      .http()
      .get('/api/v1/instruments')
      .query({ q: 'samsung', market: 'KR', limit: '1' })
      .expect(200)

    expect(res.body).toHaveLength(1)
    expect(res.body[0].market).toBe('KR')
  })

  it('LIKE 특수 문자는 글자 그대로 찾는다', async () => {
    const res = await t.http().get('/api/v1/instruments').query({ q: '%' }).expect(200)

    expect(res.body).toEqual([])
  })

  it('검색어가 없으면 400이다', async () => {
    const res = await t.http().get('/api/v1/instruments').expect(400)

    expect(codeOf(res.body)).toBe('INVALID_INPUT')
  })
})

describe('종목 하나', () => {
  it('시장·코드로 종목을 준다', async () => {
    const res = await t.http().get('/api/v1/instruments/KR/005930').expect(200)

    expect(res.body.name).toBe('삼성전자')
    expect(res.headers['cache-control']).toBe('public, max-age=3600')
  })

  it('없는 종목은 404 INSTRUMENT_NOT_FOUND다', async () => {
    const res = await t.http().get('/api/v1/instruments/US/ZZZZ').expect(404)

    expect(codeOf(res.body)).toBe('INSTRUMENT_NOT_FOUND')
  })

  it('시장 규칙에 맞지 않는 코드는 400이다', async () => {
    const res = await t.http().get('/api/v1/instruments/KR/AAPL').expect(400)

    expect(problemDetailsSchema.parse(res.body).errors).toEqual([
      { field: 'symbol', reason: 'invalid_symbol' },
    ])
  })
})

describe('시세', () => {
  it('현재가와 전일 대비 등락을 calc 규칙으로 준다', async () => {
    const res = await t.http().get('/api/v1/quotes/KR/005930').expect(200)

    expect(quoteSchema.parse(res.body)).toEqual({
      market: 'KR',
      symbol: '005930',
      price: '75000',
      previousClose: '72500',
      change: '2500',
      changeRate: '0.034483',
      currency: 'KRW',
      asOf: '2026-12-09T01:00:00.000Z',
      stale: false,
      source: 'fake',
    })
    expect(res.headers['cache-control']).toBe('no-cache')
  })

  it('10초 안의 두 번째 요청은 소스를 부르지 않는다', async () => {
    t.quotes.set('US', 'MSFT', { price: '400.00', previousClose: '390.00' })
    await t.http().get('/api/v1/quotes/US/MSFT').expect(200)

    t.quotes.set('US', 'MSFT', { price: '401.00', previousClose: '390.00' })
    t.clock.advance(TTL_MS - 1)
    const cached = await t.http().get('/api/v1/quotes/US/MSFT').expect(200)

    expect(cached.body.price).toBe('400.00')
    expect(t.quotes.calls).toBe(1)

    t.clock.advance(1)
    const fresh = await t.http().get('/api/v1/quotes/US/MSFT').expect(200)
    expect(fresh.body.price).toBe('401.00')
  })

  it('동시에 여러 번 요청해도 소스는 한 번만 부른다', async () => {
    await Promise.all(
      Array.from({ length: 5 }, () => t.http().get('/api/v1/quotes/US/NVDA').expect(200)),
    )

    expect(t.quotes.calls).toBe(1)
  })

  it('소스가 실패하면 10분 안의 이전 값을 stale로 준다', async () => {
    await t.http().get('/api/v1/quotes/US/TSLA').expect(200)
    t.quotes.fail('US', 'TSLA')
    t.clock.advance(TTL_MS)

    const stale = await t.http().get('/api/v1/quotes/US/TSLA').expect(200)
    expect(stale.body).toMatchObject({ price: '352.60', stale: true })

    t.clock.advance(STALE_LIMIT_MS)
    const gone = await t.http().get('/api/v1/quotes/US/TSLA').expect(503)
    expect(codeOf(gone.body)).toBe('QUOTE_UNAVAILABLE')
  })

  it('이전 값이 없으면 503 QUOTE_UNAVAILABLE이다', async () => {
    t.quotes.fail('US', 'META')

    const res = await t.http().get('/api/v1/quotes/US/META').expect(503)

    expect(codeOf(res.body)).toBe('QUOTE_UNAVAILABLE')
  })

  it('없는 종목의 시세는 404다', async () => {
    const res = await t.http().get('/api/v1/quotes/KR/999999').expect(404)

    expect(codeOf(res.body)).toBe('INSTRUMENT_NOT_FOUND')
  })
})
