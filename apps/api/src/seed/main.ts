import { Logger } from '@nestjs/common'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import { PASSWORD_COST } from 'domain/auth/password'
import { loadConfig } from 'global/config/app-config'
import { loadLocalEnvFile } from 'global/config/load-env-file'

import { DEMO_ACCOUNT, seedDemo } from './seed-demo'

const logger = new Logger('Seed')

async function main() {
  loadLocalEnvFile()
  const config = loadConfig(process.env)
  if (config.isProduction) throw new Error('db:seed is for local databases only')

  const pool = new Pool({ connectionString: config.databaseUrl, max: 1 })
  try {
    const result = await seedDemo(drizzle({ client: pool }), {
      cost: PASSWORD_COST.default,
      now: new Date(),
    })
    logger.log(
      result.userCreated
        ? `Created ${DEMO_ACCOUNT.email} / ${DEMO_ACCOUNT.password}`
        : `${DEMO_ACCOUNT.email} already exists (password unchanged)`,
    )
    logger.log(`Holdings: ${result.holdingsAdded} added, ${result.holdings} total`)
  } finally {
    await pool.end()
  }
}

main().catch((error: unknown) => {
  logger.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
