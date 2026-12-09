import path from 'node:path'

import { PostgreSqlContainer } from '@testcontainers/postgresql'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Pool } from 'pg'
import type { TestProject } from 'vitest/node'

const MIGRATIONS_FOLDER = path.resolve(__dirname, '../../drizzle')

export default async function setup(project: TestProject) {
  const container = await new PostgreSqlContainer('postgres:18-alpine').start()
  const databaseUrl = container.getConnectionUri()

  const pool = new Pool({ connectionString: databaseUrl, max: 1 })
  await migrate(drizzle({ client: pool }), { migrationsFolder: MIGRATIONS_FOLDER })
  await pool.end()

  project.provide('databaseUrl', databaseUrl)

  return async () => {
    await container.stop()
  }
}
