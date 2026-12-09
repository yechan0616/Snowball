import { z } from 'zod'

import { compare, isDecimalString } from '@snowball/calc'

import type { Clock } from 'global/time/clock'
import { toSeoulDate } from 'global/time/seoul'

import type { FxSource, SourceFx } from './fx-source'

export const KOREAEXIM_URL = 'https://oapi.koreaexim.go.kr/site/program/financial/exchangeJSON'

const REQUEST_TIMEOUT_MS = 5_000
const LOOKBACK_DAYS = 7
const DAY_MS = 86_400_000
const SUCCESS = 1

const rowSchema = z.object({
  result: z.number(),
  cur_unit: z.string().nullable(),
  deal_bas_r: z.string().nullable(),
})

// Weekends, holidays, and mornings before the 11:00 notice come back empty
const responseSchema = z.array(rowSchema).nullable()

export type KoreaEximFxSourceOptions = { fetch?: typeof fetch; url?: string }

export class KoreaEximFxSource implements FxSource {
  readonly name = 'koreaexim'
  private readonly fetch: typeof fetch
  private readonly url: string
  private readonly pastNotices = new Map<string, string | null>()

  constructor(
    private readonly authKey: string,
    private readonly clock: Clock,
    options: KoreaEximFxSourceOptions = {},
  ) {
    this.fetch = options.fetch ?? fetch
    this.url = options.url ?? KOREAEXIM_URL
  }

  async getUsdKrw(): Promise<SourceFx> {
    const now = this.clock.now().getTime()
    const dates = Array.from({ length: LOOKBACK_DAYS + 1 }, (_, back) =>
      toSeoulDate(new Date(now - back * DAY_MS)),
    )
    this.forgetOutside(dates)

    for (const [back, date] of dates.entries()) {
      const rate =
        back > 0 && this.pastNotices.has(date)
          ? this.pastNotices.get(date)
          : await this.fetchRate(date)
      // Today's notice can still appear later, so only past days are remembered
      if (back > 0) this.pastNotices.set(date, rate ?? null)
      if (rate) return { rate, noticeDate: date }
    }
    throw new Error(`No USD/KRW notice in the last ${LOOKBACK_DAYS} days`)
  }

  private async fetchRate(date: string) {
    const url = new URL(this.url)
    url.searchParams.set('authkey', this.authKey)
    url.searchParams.set('searchdate', date.replaceAll('-', ''))
    url.searchParams.set('data', 'AP01')

    const res = await this.fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    if (!res.ok) throw new Error(`Koreaexim request failed (HTTP ${res.status})`)
    const body = responseSchema.safeParse(await res.json().catch(() => undefined))
    if (!body.success) throw new Error('Unexpected koreaexim response')

    const rows = body.data ?? []
    const failed = rows.find((row) => row.result !== SUCCESS)
    if (failed) throw new Error(`Koreaexim returned result ${failed.result}`)

    const rate = rows.find((row) => row.cur_unit === 'USD')?.deal_bas_r?.replaceAll(',', '')
    if (!rate) return null
    if (!isDecimalString(rate) || compare(rate, '0') <= 0) {
      throw new Error('Koreaexim returned an invalid USD rate')
    }
    return rate
  }

  private forgetOutside(dates: string[]) {
    for (const date of this.pastNotices.keys()) {
      if (!dates.includes(date)) this.pastNotices.delete(date)
    }
  }
}
