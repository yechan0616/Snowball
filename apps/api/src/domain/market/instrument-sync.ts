import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'

import { InstrumentSyncService } from './instrument-sync.service'

@Injectable()
export class InstrumentSync implements OnApplicationBootstrap {
  private readonly logger = new Logger(InstrumentSync.name)

  constructor(private readonly sync: InstrumentSyncService) {}

  async onApplicationBootstrap() {
    await this.sync.syncIfEmpty().catch((error: unknown) => {
      this.logger.error(error instanceof Error ? error.stack : String(error))
    })
  }

  @Cron('0 30 6 * * *', { name: 'instrument-sync', timeZone: 'Asia/Seoul' })
  async daily() {
    await this.sync.syncAll().catch((error: unknown) => {
      this.logger.error(error instanceof Error ? error.stack : String(error))
    })
  }
}
