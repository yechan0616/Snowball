import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, eq, sql } from 'drizzle-orm'

import { DB, type Database, type Executor } from 'global/db/db.module'
import { isUniqueViolation } from 'global/db/errors'

import { holding } from './holding.schema'

type NewHolding = {
  userId: string
  market: 'KR' | 'US'
  symbol: string
  avgPrice: string
  quantity: string
  memo: string | null
}

type HoldingPatch = Partial<Pick<NewHolding, 'avgPrice' | 'quantity' | 'memo'>>

const owned = (id: string, userId: string) => and(eq(holding.id, id), eq(holding.userId, userId))

@Injectable()
export class HoldingRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  listByUser(userId: string) {
    return this.db
      .select()
      .from(holding)
      .where(eq(holding.userId, userId))
      .orderBy(asc(holding.createdAt), asc(holding.id))
  }

  async countByUser(userId: string, tx: Executor = this.db) {
    const [row] = await tx
      .select({ value: count() })
      .from(holding)
      .where(eq(holding.userId, userId))
    return row?.value ?? 0
  }

  async findOwned(id: string, userId: string) {
    const [row] = await this.db.select().from(holding).where(owned(id, userId)).limit(1)
    return row ?? null
  }

  async create(values: NewHolding, tx: Executor = this.db) {
    try {
      const [row] = await tx.transaction((inner) =>
        inner.insert(holding).values(values).returning(),
      )
      return row ?? null
    } catch (error) {
      if (isUniqueViolation(error)) return null
      throw error
    }
  }

  async updateOwned(id: string, userId: string, patch: HoldingPatch) {
    const [row] = await this.db
      .update(holding)
      .set({ ...patch, updatedAt: sql`now()` })
      .where(owned(id, userId))
      .returning()
    return row ?? null
  }

  async deleteOwned(id: string, userId: string) {
    const rows = await this.db
      .delete(holding)
      .where(owned(id, userId))
      .returning({ id: holding.id })
    return rows.length > 0
  }
}
