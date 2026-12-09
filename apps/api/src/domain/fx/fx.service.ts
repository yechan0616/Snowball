import { Inject, Injectable, Logger } from '@nestjs/common'

import type { UsdKrw } from '@snowball/contracts'

import { TtlCache } from 'global/cache/ttl-cache'
import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { BusinessException } from 'global/error/business-exception'
import { Clock } from 'global/time/clock'

import { FX_SOURCE, type FxSource, type SourceFx } from './client/fx-source'
import { FxError } from './fx.errors'

const KEY = 'USD/KRW'
const STALE_GRACE_MS = 10 * 60 * 1000
const REFRESH_COOLDOWN_MS = 10 * 60 * 1000

type CachedFx = SourceFx & { fetchedAt: Date }

@Injectable()
export class FxService {
  private readonly logger = new Logger(FxService.name)
  private readonly cache: TtlCache<string, CachedFx>
  private lastRefreshAt: Date | null = null

  constructor(
    @Inject(FX_SOURCE) private readonly source: FxSource,
    @Inject(APP_CONFIG) config: AppConfig,
    private readonly clock: Clock,
  ) {
    this.cache = new TtlCache(clock, config.cache.fxTtlMs)
  }

  async getUsdKrw() {
    return this.withStaleFallback(() => this.cache.getOrLoad(KEY, () => this.load()))
  }

  async refresh() {
    const retryAfterSeconds = this.cooldownSeconds()
    if (retryAfterSeconds > 0) {
      throw new BusinessException(FxError.FX_REFRESH_TOO_SOON, { retryAfterSeconds })
    }
    return this.withStaleFallback(async () => {
      const fx = await this.cache.reload(KEY, () => this.load())
      this.lastRefreshAt = this.clock.now()
      return fx
    })
  }

  private async load(): Promise<CachedFx> {
    const fx = await this.source.getUsdKrw()
    return { ...fx, fetchedAt: this.clock.now() }
  }

  private async withStaleFallback(read: () => Promise<CachedFx>): Promise<UsdKrw> {
    try {
      return this.toResponse(await read(), false)
    } catch (error) {
      const stale = this.cache.getStale(KEY, STALE_GRACE_MS)
      this.logger.warn(`Fx source failed: ${String(error)}`)
      if (!stale) throw new BusinessException(FxError.FX_UNAVAILABLE)
      return this.toResponse(stale, true)
    }
  }

  private cooldownSeconds() {
    if (!this.lastRefreshAt) return 0
    const remaining =
      REFRESH_COOLDOWN_MS - (this.clock.now().getTime() - this.lastRefreshAt.getTime())
    return remaining > 0 ? Math.ceil(remaining / 1000) : 0
  }

  private toResponse(fx: CachedFx, stale: boolean): UsdKrw {
    return {
      rate: fx.rate,
      noticeDate: fx.noticeDate,
      source: this.source.name,
      fetchedAt: fx.fetchedAt.toISOString(),
      stale,
    }
  }
}
