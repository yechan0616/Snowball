import { sql } from 'drizzle-orm'
import { pgTable, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core'

export const appUser = pgTable(
  'app_user',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    email: varchar('email', { length: 254 }).notNull(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    name: varchar('name', { length: 20 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique('app_user_email_key').on(table.email)],
)

export type UserRow = typeof appUser.$inferSelect
