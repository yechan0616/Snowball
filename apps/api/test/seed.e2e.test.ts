import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { holdingSummarySchema } from '@snowball/contracts'

import { PASSWORD_COST } from 'domain/auth/password'
import { holding } from 'domain/holding/holding.schema'
import { appUser } from 'domain/user/user.schema'
import { DB, type Database } from 'global/db/db.module'

import { DEMO_ACCOUNT, DEMO_HOLDINGS, seedDemo } from '../src/seed/seed-demo'
import { cookieValue } from './support/cookies'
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

describe('예시 데이터', () => {
  it('여러 번 실행해도 계정 하나·보유 종목 5개만 남는다', async () => {
    const options = { cost: PASSWORD_COST.test, now: t.clock.now() }

    const first = await seedDemo(db, options)
    expect(first).toEqual({ userCreated: true, holdingsAdded: 5, holdings: 5 })

    const second = await seedDemo(db, options)
    expect(second).toEqual({ userCreated: false, holdingsAdded: 0, holdings: 5 })

    const users = await db.select().from(appUser).where(eq(appUser.email, DEMO_ACCOUNT.email))
    expect(users).toHaveLength(1)
  })

  it('예시 계정으로 로그인하면 보유 종목 요약에 5개가 나온다', async () => {
    const signIn = await t
      .withCsrf(t.http().post('/api/v1/auth/sign-in'))
      .send({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password })
      .expect(200)
    const token = cookieValue(signIn, 'snowball_session')
    expect(token).not.toBeNull()

    const res = await t
      .http()
      .get('/api/v1/holdings/summary')
      .set('Cookie', `snowball_session=${token}`)
      .expect(200)
    const summary = holdingSummarySchema.parse(res.body)
    expect(summary.items.map((item) => item.holding.symbol).sort()).toEqual(
      DEMO_HOLDINGS.map((item) => item.symbol).sort(),
    )
    expect(summary.missingQuotes).toBe(0)

    const [user] = await db.select().from(appUser).where(eq(appUser.email, DEMO_ACCOUNT.email))
    const rows = await db
      .select()
      .from(holding)
      .where(eq(holding.userId, user?.id ?? ''))
    expect(rows).toHaveLength(5)
  })
})
