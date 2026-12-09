import { describe, expect, it } from 'vitest'

import { summarize } from './summary.js'

describe('summarize', () => {
  it('시장별 합계와 원화 전체 합계를 준다', () => {
    const result = summarize(
      [
        { market: 'KR', avgPrice: '72500', quantity: '10', price: '75000' },
        { market: 'US', avgPrice: '195', quantity: '10', price: '202' },
      ],
      '1360',
    )

    expect(result.KR).toEqual({
      cost: '725000',
      value: '750000',
      profit: '25000',
      profitRate: '0.034483',
      count: 1,
      missing: 0,
    })
    expect(result.US.usd).toEqual({
      cost: '1950.00',
      value: '2020.00',
      profit: '70.00',
      profitRate: '0.035897',
    })
    expect(result.US.krw).toEqual({
      cost: '2652000',
      value: '2747200',
      profit: '95200',
      profitRate: '0.035897',
    })
    expect(result.all).toEqual({
      cost: '3377000',
      value: '3497200',
      profit: '120200',
      profitRate: '0.035594',
    })
  })

  it('반올림 전 값을 더한다 (종목별로 반올림해서 더하면 2원이지만 합계는 1원)', () => {
    const half = { market: 'KR' as const, avgPrice: '100', quantity: '0.005', price: '200' }

    expect(summarize([half, half]).KR.profit).toBe('1')
  })

  it('시세가 없는 종목은 합계에서 빼고 개수를 센다', () => {
    const result = summarize(
      [
        { market: 'KR', avgPrice: '100', quantity: '1', price: '110' },
        { market: 'KR', avgPrice: '100', quantity: '1', price: null },
        { market: 'US', avgPrice: '1', quantity: '1' },
      ],
      '1360',
    )

    expect(result.KR).toMatchObject({ cost: '100', value: '110', count: 1, missing: 1 })
    expect(result.US).toMatchObject({ count: 0, missing: 1 })
    expect(result.missing).toBe(2)
    expect(result.all).toMatchObject({ cost: '100', profit: '10', profitRate: '0.100000' })
  })

  it('환율이 없으면 미국 원화 값과 전체 합계는 null이고 달러 합계는 준다', () => {
    const result = summarize(
      [
        { market: 'KR', avgPrice: '100', quantity: '1', price: '110' },
        { market: 'US', avgPrice: '195', quantity: '10', price: '202' },
      ],
      null,
    )

    expect(result.US.usd.profit).toBe('70.00')
    expect(result.US.krw).toBeNull()
    expect(result.all).toBeNull()
  })

  it('미국 종목이 없으면 환율 없이도 전체 합계를 준다', () => {
    const result = summarize([{ market: 'KR', avgPrice: '100', quantity: '1', price: '110' }])

    expect(result.all).toMatchObject({ cost: '100', value: '110', profit: '10' })
  })

  it('빈 목록은 0이고 수익률은 null이다', () => {
    const result = summarize([], '1360')

    expect(result.all).toEqual({ cost: '0', value: '0', profit: '0', profitRate: null })
    expect(result.US.usd).toEqual({ cost: '0.00', value: '0.00', profit: '0.00', profitRate: null })
  })
})
