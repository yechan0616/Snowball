import { Controller, Get, Inject, VERSION_NEUTRAL } from '@nestjs/common'
import { sql } from 'drizzle-orm'

import type { Health } from '@snowball/contracts'

import { DB, type Database } from 'global/db/db.module'
import { Public } from 'global/security/public.decorator'

@Public()
@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(@Inject(DB) private readonly db: Database) {}

  @Get()
  async check(): Promise<Health> {
    await this.db.execute(sql`select 1`)
    return { status: 'ok' }
  }
}
