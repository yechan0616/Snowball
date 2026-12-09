import { Inject, Injectable } from '@nestjs/common'
import { eq, sql } from 'drizzle-orm'

import { DB, type Database, type Executor } from 'global/db/db.module'

import { appUser } from './user.schema'

type NewUser = {
  email: string
  passwordHash: string
  name: string | null
}

const UNIQUE_VIOLATION = '23505'

const codeOf = (error: unknown): unknown =>
  typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined

const isUniqueViolation = (error: unknown) =>
  codeOf(error) === UNIQUE_VIOLATION ||
  (error instanceof Error && codeOf(error.cause) === UNIQUE_VIOLATION)

@Injectable()
export class UserRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  async findById(id: string, tx: Executor = this.db) {
    const [row] = await tx.select().from(appUser).where(eq(appUser.id, id)).limit(1)
    return row ?? null
  }

  async findByEmail(email: string, tx: Executor = this.db) {
    const [row] = await tx.select().from(appUser).where(eq(appUser.email, email)).limit(1)
    return row ?? null
  }

  async updatePasswordHash(id: string, passwordHash: string, tx: Executor = this.db) {
    await tx
      .update(appUser)
      .set({ passwordHash, updatedAt: sql`now()` })
      .where(eq(appUser.id, id))
  }

  async create(values: NewUser, tx: Executor = this.db) {
    try {
      // Savepoint keeps the outer transaction usable after a unique violation
      const [row] = await tx.transaction((inner) =>
        inner.insert(appUser).values(values).returning(),
      )
      return row ?? null
    } catch (error) {
      if (isUniqueViolation(error)) return null
      throw error
    }
  }

  async updateName(id: string, name: string, tx: Executor = this.db) {
    const [row] = await tx
      .update(appUser)
      .set({ name, updatedAt: sql`now()` })
      .where(eq(appUser.id, id))
      .returning()
    return row ?? null
  }

  async delete(id: string, tx: Executor = this.db) {
    const rows = await tx.delete(appUser).where(eq(appUser.id, id)).returning({ id: appUser.id })
    return rows.length > 0
  }
}
