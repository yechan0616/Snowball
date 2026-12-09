import { describe, expect, it } from 'vitest'

import { evaluate } from './profit.js'

describe('evaluate', () => {
  it('원본 예시값과 같은 결과를 낸다', () => {
    const result = evaluate({
      market: 'US',
      avgPrice: '195',
      quantity: '10',
      price: '202',
      fxRate: '1360',
    })

    expect(result).toEqual({
      currency: 'USD',
      cost: '1950.00',
      value: '2020.00',
      profit: '70.00',
      profitRate: '0.035897',
      krw: { cost: '2652000', value: '2747200', profit: '95200' },
    })
  })

  it('국내 종목은 원화로 계산하고 krw는 따로 주지 않는다', () => {
    const result = evaluate({ market: 'KR', avgPrice: '72500', quantity: '10', price: '75000' })

    expect(result).toEqual({
      currency: 'KRW',
      cost: '725000',
      value: '750000',
      profit: '25000',
      profitRate: '0.034483',
      krw: null,
    })
  })

  it('손실은 음수로 준다', () => {
    const result = evaluate({ market: 'US', avgPrice: '202', quantity: '10', price: '195' })

    expect(result?.profit).toBe('-70.00')
    expect(result?.profitRate).toBe('-0.034653')
  })

  it('부동소수점 오차 없이 계산한다', () => {
    expect(evaluate({ market: 'US', avgPrice: '0.1', quantity: '3', price: '19.99' })?.cost).toBe(
      '0.30',
    )
    expect(evaluate({ market: 'US', avgPrice: '0.1', quantity: '3', price: '19.99' })?.value).toBe(
      '59.97',
    )
    expect(
      evaluate({ market: 'KR', avgPrice: '1000000', quantity: '0.000001', price: '2000000' })
        ?.profit,
    ).toBe('1')
  })

  it('원화 금액은 .5에서 0에서 먼 쪽으로 반올림한다 (음수도 대칭)', () => {
    expect(
      evaluate({ market: 'KR', avgPrice: '100', quantity: '0.005', price: '200' }),
    ).toMatchObject({ cost: '1', value: '1', profit: '1' })
    expect(
      evaluate({ market: 'KR', avgPrice: '200', quantity: '0.005', price: '100' })?.profit,
    ).toBe('-1')
  })

  it('반올림하면 0이 되는 손실은 음수 0이 아니라 0이다', () => {
    expect(evaluate({ market: 'US', avgPrice: '1.001', quantity: '1', price: '1' })?.profit).toBe(
      '0.00',
    )
  })

  it('원금이 0이면 수익률은 null이다', () => {
    expect(
      evaluate({ market: 'KR', avgPrice: '0', quantity: '10', price: '100' })?.profitRate,
    ).toBe(null)
  })

  it('가격이 없으면 원금만 계산한다', () => {
    expect(evaluate({ market: 'US', avgPrice: '195', quantity: '10', fxRate: '1360' })).toEqual({
      currency: 'USD',
      cost: '1950.00',
      value: null,
      profit: null,
      profitRate: null,
      krw: { cost: '2652000', value: null, profit: null },
    })
  })

  it('평단가나 수량이 숫자 문자열이 아니면 null이다', () => {
    expect(evaluate({ market: 'KR', avgPrice: '', quantity: '10' })).toBeNull()
    expect(evaluate({ market: 'KR', avgPrice: '100', quantity: '1,000' })).toBeNull()
    expect(evaluate({ market: 'KR', avgPrice: '-1', quantity: '1' })).toBeNull()
  })

  it('잘못된 가격은 없는 것으로 본다', () => {
    expect(
      evaluate({ market: 'KR', avgPrice: '100', quantity: '1', price: '1e3' })?.value,
    ).toBeNull()
  })

  it('환율이 없거나 잘못되면 krw는 null이다', () => {
    expect(evaluate({ market: 'US', avgPrice: '1', quantity: '1', price: '2' })?.krw).toBeNull()
    expect(
      evaluate({ market: 'US', avgPrice: '1', quantity: '1', price: '2', fxRate: 'abc' })?.krw,
    ).toBeNull()
  })
})
