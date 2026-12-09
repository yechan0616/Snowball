import { describe, expect, it } from 'vitest'

import { parseCalculatorParams, toCalculatorSearch } from './url-state'

describe('parseCalculatorParams', () => {
  it('공유 URL을 입력값으로 바꾼다', () => {
    expect(
      parseCalculatorParams({
        m: 'us',
        s: 'AAPL',
        avg: '195',
        qty: '10',
        p: '202',
        fx: '1360',
        cur: 'krw',
      }),
    ).toEqual({
      market: 'US',
      symbol: 'AAPL',
      avgPrice: '195',
      quantity: '10',
      price: '202',
      fxRate: '1360',
      targetValue: '',
      currency: 'KRW',
    })
  })

  it('파라미터가 없으면 미국 탭의 빈 계산기다', () => {
    expect(parseCalculatorParams({})).toEqual({
      market: 'US',
      symbol: null,
      avgPrice: '',
      quantity: '',
      price: '',
      fxRate: null,
      targetValue: '',
      currency: null,
    })
  })

  it('틀린 값은 버리고 나머지는 살린다', () => {
    const input = parseCalculatorParams({
      m: 'kr',
      s: 'AAPL',
      avg: '72500.123',
      qty: '1,000',
      p: '75000',
      fx: '1360',
      cur: 'usd',
    })

    expect(input).toMatchObject({
      market: 'KR',
      symbol: null,
      avgPrice: '',
      quantity: '',
      price: '75000',
      fxRate: null,
      currency: null,
    })
  })

  it('환율은 범위 밖이면 버린다', () => {
    expect(parseCalculatorParams({ m: 'us', fx: '99' }).fxRate).toBeNull()
  })

  it('배열 파라미터는 첫 값을 쓴다', () => {
    expect(parseCalculatorParams({ m: 'us', qty: ['3', '4'] }).quantity).toBe('3')
  })
})

describe('toCalculatorSearch', () => {
  it('입력값 → URL → 입력값 왕복이 같다', () => {
    const input = parseCalculatorParams({
      m: 'us',
      s: 'BRK.B',
      avg: '471.18',
      qty: '0.5',
      p: '480',
    })

    expect(parseCalculatorParams(new URLSearchParams(toCalculatorSearch(input)))).toEqual(input)
  })

  it('유효한 값만, 비어 있지 않은 값만 쓴다', () => {
    expect(
      toCalculatorSearch({
        market: 'US',
        symbol: null,
        avgPrice: '195.',
        quantity: '10',
        price: '',
        fxRate: null,
        targetValue: '',
        currency: 'USD',
      }),
    ).toBe('m=us&qty=10&cur=usd')
  })

  it('환율은 직접 입력했을 때만 쓰고, 국내 탭에는 통화를 쓰지 않는다', () => {
    expect(
      toCalculatorSearch({
        market: 'KR',
        symbol: '005930',
        avgPrice: '72500',
        quantity: '10',
        price: '75000',
        fxRate: '1360',
        targetValue: '',
        currency: 'KRW',
      }),
    ).toBe('m=kr&s=005930&avg=72500&qty=10&p=75000')
  })
})
