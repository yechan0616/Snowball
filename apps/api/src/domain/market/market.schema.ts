import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  index,
  pgTable,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

export const instrument = pgTable(
  'instrument',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    market: varchar('market', { length: 2 }).$type<'KR' | 'US'>().notNull(),
    symbol: varchar('symbol', { length: 16 }).notNull(),
    exchange: varchar('exchange', { length: 10 })
      .$type<'KOSPI' | 'KOSDAQ' | 'NASDAQ' | 'NYSE' | 'AMEX'>()
      .notNull(),
    name: varchar('name', { length: 100 }).notNull(),
    nameEn: varchar('name_en', { length: 200 }),
    listed: boolean('listed').notNull().default(true),
    syncedAt: timestamp('synced_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('instrument_market_symbol_key').on(table.market, table.symbol),
    check('instrument_market_check', sql`${table.market} in ('KR', 'US')`),
    check(
      'instrument_exchange_check',
      sql`${table.exchange} in ('KOSPI', 'KOSDAQ', 'NASDAQ', 'NYSE', 'AMEX')`,
    ),
    index('instrument_market_listed_idx').on(table.market, table.listed),
    index('instrument_symbol_pattern_idx').on(table.symbol.op('text_pattern_ops')),
  ],
)

export type InstrumentRow = typeof instrument.$inferSelect
