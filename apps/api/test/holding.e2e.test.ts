import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { evaluate, summarize } from '@snowball/calc'
import {
  holdingSchema,
  holdingSummarySchema,
  problemDetailsSchema,
  type Holding,
} from '@snowball/contracts'

import { holding } from 'domain/holding/holding.schema'
import { instrument } from 'domain/market/market.schema'
import { DB, type Database } from 'global/db/db.module'

import { createTestApp, type TestApp } from './test-app'

let t: TestApp
let db: Database

beforeAll(async () => {
  t = await createTestApp()
  db = t.app.get(DB)
})

afterAll(async () => {
  await t.app.close()
})

beforeEach(() => {
  t.quotes.reset()
  t.fx.reset()
  t.clock.advance(30 * 60 * 1000)
})

const codeOf = (body: unknown) => problemDetailsSchema.parse(body).code

type User = Awaited<ReturnType<TestApp['asUser']>>

const add = (user: User, body: Record<string, unknown>) =>
  user.write('post', '/api/v1/holdings').send(body)

const samsung = { market: 'KR', symbol: '005930', avgPrice: '72500', quantity: '10' }
const apple = { market: 'US', symbol: 'AAPL', avgPrice: '195', quantity: '10' }

describe('보유 종목 추가·목록', () => {
  it('추가하면 201과 Location, 목록에 추가한 순서로 보인다', async () => {
    const user = await t.asUser()

    const first = await add(user, { ...samsung, memo: '  장기 ' }).expect(201)
    await add(user, apple).expect(201)

    const created = holdingSchema.parse(first.body)
    expect(created).toMatchObject({ ...samsung, memo: '장기' })
    expect(first.headers.location).toBe(`/api/v1/holdings/${created.id}`)
    const list = await user.get('/api/v1/holdings').expect(200)
    expect(list.body.map((item: Holding) => item.symbol)).toEqual(['005930', 'AAPL'])
  })

  it('DB의 끝자리 0 없이 숫자를 준다', async () => {
    const user = await t.asUser()

    const res = await add(user, { ...apple, avgPrice: '195.5000', quantity: '0.500000' }).expect(
      201,
    )

    expect(res.body).toMatchObject({ avgPrice: '195.5', quantity: '0.5' })
  })

  it('같은 종목을 두 번 담으면 409 HOLDING_DUPLICATE다', async () => {
    const user = await t.asUser()
    await add(user, samsung).expect(201)

    expect(codeOf((await add(user, samsung).expect(409)).body)).toBe('HOLDING_DUPLICATE')
  })

  it('다른 사용자는 같은 종목을 담을 수 있다', async () => {
    await add(await t.asUser(), samsung).expect(201)
    await add(await t.asUser(), samsung).expect(201)
  })

  it('51번째는 409 HOLDING_LIMIT_REACHED다', async () => {
    const user = await t.asUser()
    const symbols = Array.from({ length: 51 }, (_, index) => `L${String(index).padStart(2, '0')}`)
    await db
      .insert(instrument)
      .values(
        symbols.map((symbol) => ({
          market: 'US' as const,
          symbol,
          exchange: 'NYSE' as const,
          name: `Limit ${symbol}`,
          syncedAt: t.clock.now(),
        })),
      )
      .onConflictDoNothing()
    await db.insert(holding).values(
      symbols.slice(0, 50).map((symbol) => ({
        userId: user.userId,
        market: 'US' as const,
        symbol,
        avgPrice: '1',
        quantity: '1',
      })),
    )

    const res = await add(user, {
      market: 'US',
      symbol: 'L50',
      avgPrice: '1',
      quantity: '1',
    }).expect(409)

    expect(codeOf(res.body)).toBe('HOLDING_LIMIT_REACHED')
  })

  it('모르는 종목은 404 INSTRUMENT_NOT_FOUND다', async () => {
    const user = await t.asUser()

    expect(codeOf((await add(user, { ...apple, symbol: 'ZZZZ' }).expect(404)).body)).toBe(
      'INSTRUMENT_NOT_FOUND',
    )
  })

  it('시장 규칙에 맞지 않는 값은 400이다', async () => {
    const user = await t.asUser()

    const res = await add(user, { ...samsung, avgPrice: '72500.123' }).expect(400)

    expect(problemDetailsSchema.parse(res.body).errors).toEqual([
      { field: 'avgPrice', reason: 'too_many_decimals' },
    ])
  })

  it('로그인하지 않으면 401이다', async () => {
    await t.http().get('/api/v1/holdings').expect(401)
  })
})

describe('보유 종목 수정·삭제', () => {
  it('보낸 필드만 바꾸고 memo null은 지운다', async () => {
    const user = await t.asUser()
    const { body } = await add(user, { ...apple, memo: '메모' }).expect(201)

    const res = await user
      .write('patch', `/api/v1/holdings/${body.id}`)
      .send({ quantity: '12' })
      .expect(200)
    expect(res.body).toMatchObject({ quantity: '12', avgPrice: '195', memo: '메모' })

    const cleared = await user
      .write('patch', `/api/v1/holdings/${body.id}`)
      .send({ memo: null })
      .expect(200)
    expect(cleared.body.memo).toBeNull()
  })

  it('평단가 자리수는 저장된 종목의 시장 규칙으로 본다 (국내 2자리)', async () => {
    const user = await t.asUser()
    const { body } = await add(user, samsung).expect(201)

    const res = await user
      .write('patch', `/api/v1/holdings/${body.id}`)
      .send({ avgPrice: '72500.123' })
      .expect(400)

    expect(problemDetailsSchema.parse(res.body).errors).toEqual([
      { field: 'avgPrice', reason: 'too_many_decimals' },
    ])
  })

  it('빈 수정은 400이다', async () => {
    const user = await t.asUser()
    const { body } = await add(user, samsung).expect(201)

    await user.write('patch', `/api/v1/holdings/${body.id}`).send({}).expect(400)
  })

  it('삭제하면 204이고 목록에서 사라진다', async () => {
    const user = await t.asUser()
    const { body } = await add(user, samsung).expect(201)

    await user.write('delete', `/api/v1/holdings/${body.id}`).expect(204)

    expect((await user.get('/api/v1/holdings')).body).toEqual([])
  })

  it('다른 사용자의 보유 종목은 읽기·수정·삭제 모두 404다', async () => {
    const owner = await t.asUser()
    const other = await t.asUser()
    const { body } = await add(owner, samsung).expect(201)

    const patch = await other
      .write('patch', `/api/v1/holdings/${body.id}`)
      .send({ quantity: '1' })
      .expect(404)
    const remove = await other.write('delete', `/api/v1/holdings/${body.id}`).expect(404)

    expect(codeOf(patch.body)).toBe('HOLDING_NOT_FOUND')
    expect(codeOf(remove.body)).toBe('HOLDING_NOT_FOUND')
    expect((await other.get('/api/v1/holdings')).body).toEqual([])
    expect((await owner.get('/api/v1/holdings')).body).toHaveLength(1)
  })

  it('id가 UUID가 아니면 400이다', async () => {
    const user = await t.asUser()

    await user.write('delete', '/api/v1/holdings/not-a-uuid').expect(400)
  })
})

describe('평가 요약', () => {
  it('종목별 평가와 합계가 calc 결과와 같다', async () => {
    const user = await t.asUser()
    await add(user, samsung).expect(201)
    await add(user, apple).expect(201)
    t.fx.set('1360.00', '2026-12-09')

    const res = await user.get('/api/v1/holdings/summary').expect(200)

    const summary = holdingSummarySchema.parse(res.body)
    expect(summary.items.map((item) => item.instrument.name)).toEqual(['삼성전자', 'Apple'])
    expect(summary.items[1]?.evaluation).toEqual(
      evaluate({ ...apple, market: 'US', price: '202.00', fxRate: '1360.00' }),
    )
    expect(summary.totals).toEqual(
      summarize(
        [
          { ...samsung, market: 'KR', price: '75000' },
          { ...apple, market: 'US', price: '202.00' },
        ],
        '1360.00',
      ),
    )
    expect(summary.totals.all).toMatchObject({
      cost: '3377000',
      value: '3497200',
      profit: '120200',
    })
    expect(summary).toMatchObject({ missingQuotes: 0, fx: { rate: '1360.00' } })
  })

  it('시세를 못 받은 종목은 quote null이고 합계에서 빠진다', async () => {
    const user = await t.asUser()
    await add(user, samsung).expect(201)
    await add(user, { ...samsung, symbol: '000660' }).expect(201)
    t.quotes.fail('KR', '000660')

    const res = await user.get('/api/v1/holdings/summary').expect(200)

    const summary = holdingSummarySchema.parse(res.body)
    expect(summary.items[1]?.quote).toBeNull()
    expect(summary.items[1]?.evaluation).toMatchObject({ cost: '725000', value: null })
    expect(summary.missingQuotes).toBe(1)
    expect(summary.totals.KR).toMatchObject({ count: 1, missing: 1, cost: '725000' })
  })

  it('환율을 못 받으면 fx null, 원화 합계 null이고 달러 합계는 준다', async () => {
    const user = await t.asUser()
    await add(user, apple).expect(201)
    t.fx.fail()

    const summary = holdingSummarySchema.parse(
      (await user.get('/api/v1/holdings/summary').expect(200)).body,
    )

    expect(summary.fx).toBeNull()
    expect(summary.totals.all).toBeNull()
    expect(summary.totals.US.usd.profit).toBe('70.00')
  })

  it('국내 종목만 있으면 환율을 부르지 않는다', async () => {
    const user = await t.asUser()
    await add(user, samsung).expect(201)

    const summary = holdingSummarySchema.parse(
      (await user.get('/api/v1/holdings/summary').expect(200)).body,
    )

    expect(t.fx.calls).toBe(0)
    expect(summary.fx).toBeNull()
    expect(summary.totals.all?.profit).toBe('25000')
  })

  it('보유 종목이 없으면 빈 목록과 0 합계다', async () => {
    const user = await t.asUser()

    const summary = holdingSummarySchema.parse(
      (await user.get('/api/v1/holdings/summary').expect(200)).body,
    )

    expect(summary.items).toEqual([])
    expect(summary.totals.all).toEqual({ cost: '0', value: '0', profit: '0', profitRate: null })
  })
})

describe('탈퇴', () => {
  it('탈퇴하면 보유 종목도 지워진다', async () => {
    const user = await t.asUser()
    await add(user, samsung).expect(201)

    await user.write('delete', '/api/v1/me').expect(204)

    expect(await db.select().from(holding).where(eq(holding.userId, user.userId))).toEqual([])
  })
})
