import { sql } from 'drizzle-orm'
import { pgTable, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core'

export const appUser = pgTable(
  'app_user',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    googleSub: varchar('google_sub', { length: 255 }).notNull(),
    email: varchar('email', { length: 320 }),
    name: varchar('name', { length: 20 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique('app_user_google_sub_key').on(table.googleSub)],
)

export type UserRow = typeof appUser.$inferSelect
