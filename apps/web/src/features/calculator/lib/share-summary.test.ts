import { describe, expect, it } from 'vitest'

import { buildShareSummary, type ShareInput } from './share-summary'

const original: ShareInput = {
  market: 'US',
  symbol: 'AAPL',
  name: 'Apple',
  avgPrice: '195',
  quantity: '10',
  price: '202',
  fxRate: '1360',
  currency: 'KRW',
}

describe('buildShareSummary', () => {
  it('원화로 보는 중이면 원화 금액과 환율을 담는다 (원본 예시값)', () => {
    expect(buildShareSummary(original)).toEqual({
      symbol: 'AAPL',
      name: 'Apple',
      profit: '+95,200원',
      profitRate: '+3.59%',
      trend: 'up',
      cost: '2,652,000원',
      value: '2,747,200원',
      avgPrice: '$195.00',
      price: '$202.00',
      quantity: '10',
      fxRate: '1,360.00원',
      isConverted: true,
    })
  })

  it('달러로 보는 중이거나 환율이 없으면 달러로 담는다', () => {
    expect(buildShareSummary({ ...original, currency: 'USD' })).toMatchObject({
      profit: '+$70.00',
      cost: '$1,950.00',
      fxRate: null,
      isConverted: false,
    })
    expect(buildShareSummary({ ...original, fxRate: null })?.profit).toBe('+$70.00')
  })

  it('손실은 down, 0은 flat이다', () => {
    expect(buildShareSummary({ ...original, price: '190' })?.trend).toBe('down')
    expect(buildShareSummary({ ...original, price: '195' })?.trend).toBe('flat')
  })

  it('계산할 값이 모자라면 null이다', () => {
    expect(buildShareSummary({ ...original, price: '' })).toBeNull()
    expect(buildShareSummary({ ...original, quantity: '' })).toBeNull()
  })

  it('국내 종목은 환율을 무시하고 원화다', () => {
    expect(
      buildShareSummary({
        ...original,
        market: 'KR',
        symbol: '005930',
        name: '삼성전자',
        avgPrice: '72500',
        price: '75000',
      }),
    ).toMatchObject({ profit: '+25,000원', avgPrice: '72,500원', fxRate: null, isConverted: false })
  })
})
