import 'reflect-metadata'

import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

import { InstrumentSyncService } from 'domain/market/instrument-sync.service'
import { loadLocalEnvFile } from 'global/config/load-env-file'

import { AppModule } from './app.module'

const logger = new Logger('SyncInstruments')

async function main() {
  loadLocalEnvFile()
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  })
  try {
    await app.get(InstrumentSyncService).syncAll()
  } finally {
    await app.close()
  }
}

main().catch((error: unknown) => {
  logger.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
