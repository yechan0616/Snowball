import { Inject, Injectable } from '@nestjs/common'
import { and, count, eq, ilike, like, ne, or, sql, type SQL } from 'drizzle-orm'

import { DB, type Database, type Executor } from 'global/db/db.module'

import type { Market, SourceInstrument } from './client/instrument-source'
import { instrument } from './market.schema'

const UPSERT_BATCH = 500

const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&')

type SearchOptions = { query: string; market?: Market; limit: number }

@Injectable()
export class MarketRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  async search({ query, market, limit }: SearchOptions) {
    const symbolPrefix = `${escapeLike(query.toUpperCase())}%`
    const namePattern = `%${escapeLike(query)}%`
    const conditions: SQL[] = [eq(instrument.listed, true)]
    if (market) conditions.push(eq(instrument.market, market))

    const matches = or(
      like(instrument.symbol, symbolPrefix),
      ilike(instrument.name, namePattern),
      ilike(instrument.nameEn, namePattern),
    )
    const rank = sql`case when ${instrument.symbol} = ${query.toUpperCase()} then 0
      when ${instrument.symbol} like ${symbolPrefix} then 1 else 2 end`

    return this.db
      .select()
      .from(instrument)
      .where(and(...conditions, matches))
      .orderBy(rank, sql`length(${instrument.name})`, instrument.name)
      .limit(limit)
  }

  async find(market: Market, symbol: string) {
    const [row] = await this.db
      .select()
      .from(instrument)
      .where(and(eq(instrument.market, market), eq(instrument.symbol, symbol)))
      .limit(1)
    return row ?? null
  }

  async findMany(keys: { market: Market; symbol: string }[]) {
    if (keys.length === 0) return []
    const matches = keys.map((key) =>
      and(eq(instrument.market, key.market), eq(instrument.symbol, key.symbol)),
    )
    return this.db
      .select()
      .from(instrument)
      .where(or(...matches))
  }

  async count() {
    const [row] = await this.db.select({ value: count() }).from(instrument)
    return row?.value ?? 0
  }

  async upsert(items: SourceInstrument[], syncedAt: Date, tx: Executor = this.db) {
    for (let start = 0; start < items.length; start += UPSERT_BATCH) {
      const batch = items.slice(start, start + UPSERT_BATCH)
      await tx
        .insert(instrument)
        .values(batch.map((item) => ({ ...item, listed: true, syncedAt })))
        .onConflictDoUpdate({
          target: [instrument.market, instrument.symbol],
          set: {
            exchange: sql`excluded.exchange`,
            name: sql`excluded.name`,
            nameEn: sql`excluded.name_en`,
            listed: true,
            syncedAt,
            updatedAt: sql`now()`,
          },
        })
    }
  }

  async unlistNotSyncedAt(market: Market, syncedAt: Date, tx: Executor = this.db) {
    await tx
      .update(instrument)
      .set({ listed: false, updatedAt: sql`now()` })
      .where(
        and(
          eq(instrument.market, market),
          eq(instrument.listed, true),
          ne(instrument.syncedAt, syncedAt),
        ),
      )
  }
}
