import { sql } from 'drizzle-orm'
import {
  check,
  foreignKey,
  index,
  numeric,
  pgTable,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

import { instrument } from 'domain/market/market.schema'
import { appUser } from 'domain/user/user.schema'

export const holding = pgTable(
  'holding',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => appUser.id, { onDelete: 'cascade' }),
    market: varchar('market', { length: 2 }).$type<'KR' | 'US'>().notNull(),
    symbol: varchar('symbol', { length: 16 }).notNull(),
    avgPrice: numeric('avg_price', { precision: 20, scale: 4 }).notNull(),
    quantity: numeric('quantity', { precision: 20, scale: 6 }).notNull(),
    memo: varchar('memo', { length: 40 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('holding_user_market_symbol_key').on(table.userId, table.market, table.symbol),
    index('holding_user_created_idx').on(table.userId, table.createdAt),
    check('holding_positive_check', sql`${table.avgPrice} > 0 and ${table.quantity} > 0`),
    foreignKey({
      name: 'holding_instrument_fk',
      columns: [table.market, table.symbol],
      foreignColumns: [instrument.market, instrument.symbol],
    }),
  ],
)

export type HoldingRow = typeof holding.$inferSelect
