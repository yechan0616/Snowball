import path from 'node:path'

import { Logger } from '@nestjs/common'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Pool } from 'pg'

import { loadConfig } from 'global/config/app-config'
import { loadLocalEnvFile } from 'global/config/load-env-file'

const MIGRATIONS_FOLDER = path.resolve(__dirname, '../drizzle')

async function run() {
  loadLocalEnvFile()
  const config = loadConfig(process.env)
  const pool = new Pool({ connectionString: config.databaseUrl, max: 1 })
  try {
    await migrate(drizzle({ client: pool }), { migrationsFolder: MIGRATIONS_FOLDER })
    new Logger('Migrate').log('Migrations applied')
  } finally {
    await pool.end()
  }
}

run().catch((error: unknown) => {
  new Logger('Migrate').error(error instanceof Error ? error.stack : String(error))
  process.exitCode = 1
})
