import { sql } from 'drizzle-orm'
import { index, pgTable, timestamp, unique, uuid } from 'drizzle-orm/pg-core'

import { bytea } from 'global/db/columns'
import { appUser } from 'domain/user/user.schema'

export const userSession = pgTable(
  'user_session',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => appUser.id, { onDelete: 'cascade' }),
    tokenHash: bytea('token_hash').notNull(),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true }).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('user_session_token_hash_key').on(table.tokenHash),
    index('user_session_user_id_idx').on(table.userId),
    index('user_session_expires_at_idx').on(table.expiresAt),
  ],
)

export const signInNonce = pgTable(
  'sign_in_nonce',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    nonceHash: bytea('nonce_hash').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('sign_in_nonce_nonce_hash_key').on(table.nonceHash),
    index('sign_in_nonce_expires_at_idx').on(table.expiresAt),
  ],
)

export type SessionRow = typeof userSession.$inferSelect
