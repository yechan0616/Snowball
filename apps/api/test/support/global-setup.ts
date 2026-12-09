import { PostgreSqlContainer } from '@testcontainers/postgresql'
import type { TestProject } from 'vitest/node'

export default async function setup(project: TestProject) {
  const container = await new PostgreSqlContainer('postgres:18-alpine').start()
  project.provide('databaseUrl', container.getConnectionUri())

  return async () => {
    await container.stop()
  }
}
