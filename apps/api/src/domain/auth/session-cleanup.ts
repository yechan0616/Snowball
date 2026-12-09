import { Injectable, Logger } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'

import { SessionService } from './session.service'

@Injectable()
export class SessionCleanup {
  private readonly logger = new Logger(SessionCleanup.name)

  constructor(private readonly sessions: SessionService) {}

  @Cron('0 0 5 * * *', { name: 'session-cleanup', timeZone: 'Asia/Seoul' })
  async daily() {
    try {
      const { sessions, nonces } = await this.sessions.deleteExpired()
      this.logger.log(`Deleted ${sessions} expired sessions and ${nonces} nonces`)
    } catch (error) {
      this.logger.error(error instanceof Error ? error.stack : String(error))
    }
  }
}
