import { Inject, Injectable, Logger } from '@nestjs/common'

import { DB, type Database } from 'global/db/db.module'
import { Clock } from 'global/time/clock'

import { INSTRUMENT_SOURCE, type InstrumentSource, type Market } from './client/instrument-source'
import { MarketRepository } from './market.repository'

const MARKETS: Market[] = ['KR', 'US']

@Injectable()
export class InstrumentSyncService {
  private readonly logger = new Logger(InstrumentSyncService.name)

  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly repository: MarketRepository,
    @Inject(INSTRUMENT_SOURCE) private readonly source: InstrumentSource,
    private readonly clock: Clock,
  ) {}

  async syncAll() {
    for (const market of MARKETS) await this.syncMarket(market)
  }

  async syncIfEmpty() {
    if ((await this.repository.count()) === 0) await this.syncAll()
  }

  private async syncMarket(market: Market) {
    const startedAt = this.clock.now()
    const items = await this.source.fetchAll(market)
    // An empty list means the source failed; keep existing rows listed
    if (items.length === 0) {
      this.logger.warn(`Instrument source returned no rows for ${market}`)
      return
    }
    await this.db.transaction(async (tx) => {
      await this.repository.upsert(items, startedAt, tx)
      await this.repository.unlistNotSyncedAt(market, startedAt, tx)
    })
    const elapsed = this.clock.now().getTime() - startedAt.getTime()
    this.logger.log(`Synced ${items.length} ${market} instruments in ${elapsed}ms`)
  }
}
