import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { InstrumentSyncService } from 'domain/market/instrument-sync.service'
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

describe('종목 마스터 동기화', () => {
  it('목록에서 빠진 종목은 지우지 않고 listed=false로 두며 검색에서만 빠진다', async () => {
    await db.insert(instrument).values({
      market: 'US',
      symbol: 'GONE',
      exchange: 'NYSE',
      name: 'Gone Holdings',
      nameEn: null,
      syncedAt: new Date('2026-01-01T00:00:00Z'),
    })

    t.clock.advance(60_000)
    await t.app.get(InstrumentSyncService).syncAll()

    const [row] = await db.select().from(instrument).where(eq(instrument.symbol, 'GONE'))
    expect(row?.listed).toBe(false)

    const search = await t.http().get('/api/v1/instruments').query({ q: 'Gone' }).expect(200)
    expect(search.body).toEqual([])
    await t.http().get('/api/v1/instruments/US/GONE').expect(200)
  })

  it('다시 목록에 오른 종목은 listed=true로 돌아오고 이름이 갱신된다', async () => {
    await db
      .update(instrument)
      .set({ listed: false, name: 'Old Apple' })
      .where(eq(instrument.symbol, 'AAPL'))

    t.clock.advance(60_000)
    await t.app.get(InstrumentSyncService).syncAll()

    const [row] = await db.select().from(instrument).where(eq(instrument.symbol, 'AAPL'))
    expect(row).toMatchObject({ listed: true, name: 'Apple' })
  })
})
