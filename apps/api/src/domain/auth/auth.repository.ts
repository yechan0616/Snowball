import { Inject, Injectable } from '@nestjs/common'
import { and, eq, lte, ne, or, sql } from 'drizzle-orm'

import { DB, type Database, type Executor } from 'global/db/db.module'

import { userSession } from './auth.schema'

type NewSession = {
  userId: string
  tokenHash: Buffer
  lastUsedAt: Date
  expiresAt: Date
}

@Injectable()
export class AuthRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  async createSession(values: NewSession, tx: Executor = this.db) {
    const [row] = await tx.insert(userSession).values(values).returning()
    if (!row) throw new Error('Session insert returned no row')
    return row
  }

  async findSessionByHash(tokenHash: Buffer) {
    const [row] = await this.db
      .select()
      .from(userSession)
      .where(eq(userSession.tokenHash, tokenHash))
      .limit(1)
    return row ?? null
  }

  async touchSession(id: string, lastUsedAt: Date) {
    await this.db
      .update(userSession)
      .set({ lastUsedAt, updatedAt: sql`now()` })
      .where(eq(userSession.id, id))
  }

  async deleteSession(id: string) {
    await this.db.delete(userSession).where(eq(userSession.id, id))
  }

  async deleteOtherSessions(userId: string, keepSessionId: string, tx: Executor = this.db) {
    await tx
      .delete(userSession)
      .where(and(eq(userSession.userId, userId), ne(userSession.id, keepSessionId)))
  }

  async deleteExpired(now: Date, idleBefore: Date) {
    const rows = await this.db
      .delete(userSession)
      .where(or(lte(userSession.expiresAt, now), lte(userSession.lastUsedAt, idleBefore)))
      .returning({ id: userSession.id })
    return rows.length
  }
}
