import type { Clock } from 'global/time/clock'
import { todayInSeoul } from 'global/time/seoul'

import type { FxSource } from './fx-source'

const DEFAULT_RATE = '1380.50'

export class FakeFxSource implements FxSource {
  readonly name = 'fake'
  private override: { rate: string; noticeDate: string } | null = null
  private failing = false
  calls = 0

  constructor(private readonly clock: Clock) {}

  async getUsdKrw() {
    this.calls += 1
    if (this.failing) throw new Error('Fake fx failure')
    return this.override ?? { rate: DEFAULT_RATE, noticeDate: todayInSeoul(this.clock) }
  }

  set(rate: string, noticeDate: string) {
    this.failing = false
    this.override = { rate, noticeDate }
  }

  fail() {
    this.failing = true
  }

  reset() {
    this.override = null
    this.failing = false
    this.calls = 0
  }
}
