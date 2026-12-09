import { describe, expect, it, vi } from 'vitest'

import { Clock } from 'global/time/clock'

import { TtlCache } from './ttl-cache'

class FixedClock extends Clock {
  private current = new Date('2026-12-09T01:00:00Z').getTime()

  now() {
    return new Date(this.current)
  }

  advance(ms: number) {
    this.current += ms
  }
}

const TTL = 10_000

describe('TtlCache', () => {
  it('TTL 안에서는 다시 불러오지 않는다', async () => {
    const clock = new FixedClock()
    const cache = new TtlCache<string, string>(clock, TTL)
    const load = vi.fn().mockResolvedValue('202')

    await cache.getOrLoad('US:AAPL', load)
    clock.advance(TTL - 1)
    await cache.getOrLoad('US:AAPL', load)

    expect(load).toHaveBeenCalledTimes(1)
  })

  it('TTL이 지나면 다시 불러온다', async () => {
    const clock = new FixedClock()
    const cache = new TtlCache<string, string>(clock, TTL)
    const load = vi.fn().mockResolvedValueOnce('202').mockResolvedValueOnce('203')

    await cache.getOrLoad('US:AAPL', load)
    clock.advance(TTL)

    expect(await cache.getOrLoad('US:AAPL', load)).toBe('203')
  })

  it('동시에 요청해도 한 번만 불러온다', async () => {
    const cache = new TtlCache<string, string>(new FixedClock(), TTL)
    const load = vi.fn().mockResolvedValue('202')

    const values = await Promise.all(
      Array.from({ length: 10 }, () => cache.getOrLoad('US:AAPL', load)),
    )

    expect(load).toHaveBeenCalledTimes(1)
    expect(new Set(values)).toEqual(new Set(['202']))
  })

  it('불러오기에 실패하면 저장하지 않고 다음 요청에 다시 시도한다', async () => {
    const cache = new TtlCache<string, string>(new FixedClock(), TTL)
    const load = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce('202')

    await expect(cache.getOrLoad('US:AAPL', load)).rejects.toThrow('down')

    expect(await cache.getOrLoad('US:AAPL', load)).toBe('202')
  })

  it('TTL이 지난 뒤 허용 시간 안이면 stale로 꺼낼 수 있다', async () => {
    const clock = new FixedClock()
    const cache = new TtlCache<string, string>(clock, TTL)
    await cache.getOrLoad('US:AAPL', async () => '202')

    clock.advance(TTL + 600_000 - 1)

    expect(cache.get('US:AAPL')).toBeUndefined()
    expect(cache.getStale('US:AAPL', 600_000)).toBe('202')
    clock.advance(1)
    expect(cache.getStale('US:AAPL', 600_000)).toBeUndefined()
  })

  it('reload는 TTL과 상관없이 다시 불러오고, 실패하면 이전 값을 남긴다', async () => {
    const cache = new TtlCache<string, string>(new FixedClock(), TTL)
    await cache.getOrLoad('USD/KRW', async () => '1380.50')

    await expect(cache.reload('USD/KRW', () => Promise.reject(new Error('down')))).rejects.toThrow()
    expect(cache.get('USD/KRW')).toBe('1380.50')

    expect(await cache.reload('USD/KRW', async () => '1381.00')).toBe('1381.00')
    expect(cache.get('USD/KRW')).toBe('1381.00')
  })
})
