import { describe, expect, it } from 'vitest'

import { requiredPrice } from './target.js'

describe('requiredPrice', () => {
  it('목표 평가금을 수량으로 나눈다 (원본 kou.html과 같은 계산)', () => {
    expect(
      requiredPrice({
        market: 'KR',
        quantity: '10',
        targetValue: '1000000',
        targetCurrency: 'KRW',
        price: '75000',
      }),
    ).toEqual({ currency: 'KRW', requiredPrice: '100000', changeFromPrice: '0.333333' })
  })

  it('나누어떨어지지 않으면 올린다', () => {
    expect(
      requiredPrice({ market: 'KR', quantity: '3', targetValue: '1000000', targetCurrency: 'KRW' })
        ?.requiredPrice,
    ).toBe('333334')
    expect(
      requiredPrice({ market: 'US', quantity: '3', targetValue: '1000', targetCurrency: 'USD' })
        ?.requiredPrice,
    ).toBe('333.34')
  })

  it('미국 종목의 원화 목표는 환율로 나눈 뒤 계산한다', () => {
    expect(
      requiredPrice({
        market: 'US',
        quantity: '10',
        targetValue: '3000000',
        targetCurrency: 'KRW',
        fxRate: '1360',
        price: '202',
      }),
    ).toEqual({ currency: 'USD', requiredPrice: '220.59', changeFromPrice: '0.092030' })
  })

  it('이미 목표를 넘었으면 변화율은 음수다', () => {
    expect(
      requiredPrice({
        market: 'KR',
        quantity: '10',
        targetValue: '500000',
        targetCurrency: 'KRW',
        price: '75000',
      })?.changeFromPrice,
    ).toBe('-0.333333')
  })

  it('통화가 다른데 환율이 없으면 null이다', () => {
    expect(
      requiredPrice({
        market: 'US',
        quantity: '10',
        targetValue: '3000000',
        targetCurrency: 'KRW',
      }),
    ).toBeNull()
  })

  it('수량이 0이면 null이다', () => {
    expect(
      requiredPrice({ market: 'KR', quantity: '0', targetValue: '1000', targetCurrency: 'KRW' }),
    ).toBeNull()
  })

  it('가격이 없으면 변화율은 null이다', () => {
    expect(
      requiredPrice({ market: 'KR', quantity: '10', targetValue: '1000', targetCurrency: 'KRW' })
        ?.changeFromPrice,
    ).toBeNull()
  })
})
