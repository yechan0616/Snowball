import { eq } from 'drizzle-orm'

import { hashPassword, type PASSWORD_COST } from 'domain/auth/password'
import { holding } from 'domain/holding/holding.schema'
import { FAKE_INSTRUMENTS } from 'domain/market/client/fake-instruments'
import { instrument } from 'domain/market/market.schema'
import { appUser } from 'domain/user/user.schema'
import type { Database } from 'global/db/db.module'

export const DEMO_ACCOUNT = {
  email: 'demo@snowball.dev',
  password: 'snowball-demo',
  name: 'Demo',
} as const

export const DEMO_HOLDINGS = [
  { market: 'KR', symbol: '005930', avgPrice: '68500', quantity: '30', memo: '적립식' },
  { market: 'KR', symbol: '000660', avgPrice: '212000', quantity: '5', memo: null },
  { market: 'KR', symbol: '035720', avgPrice: '52000', quantity: '20', memo: null },
  { market: 'US', symbol: 'AAPL', avgPrice: '184.30', quantity: '12', memo: null },
  { market: 'US', symbol: 'NVDA', avgPrice: '121.50', quantity: '25', memo: '장기' },
] as const

type SeedOptions = {
  cost: (typeof PASSWORD_COST)[keyof typeof PASSWORD_COST]
  now: Date
}

export async function seedDemo(db: Database, { cost, now }: SeedOptions) {
  const passwordHash = await hashPassword(DEMO_ACCOUNT.password, cost)

  return db.transaction(async (tx) => {
    await tx
      .insert(instrument)
      .values(
        FAKE_INSTRUMENTS.map(({ market, symbol, exchange, name, nameEn }) => ({
          market,
          symbol,
          exchange,
          name,
          nameEn,
          syncedAt: now,
        })),
      )
      .onConflictDoNothing()

    const [created] = await tx
      .insert(appUser)
      .values({ email: DEMO_ACCOUNT.email, passwordHash, name: DEMO_ACCOUNT.name })
      .onConflictDoNothing()
      .returning({ id: appUser.id })
    const [user] = created
      ? [created]
      : await tx
          .select({ id: appUser.id })
          .from(appUser)
          .where(eq(appUser.email, DEMO_ACCOUNT.email))

    if (!user) throw new Error('Demo user could not be created')

    const holdings = await tx
      .insert(holding)
      .values(DEMO_HOLDINGS.map((item) => ({ ...item, userId: user.id })))
      .onConflictDoNothing()
      .returning({ id: holding.id })

    const total = await tx
      .select({ id: holding.id })
      .from(holding)
      .where(eq(holding.userId, user.id))

    return { userCreated: Boolean(created), holdingsAdded: holdings.length, holdings: total.length }
  })
}
