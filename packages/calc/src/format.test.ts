import { describe, expect, it } from 'vitest'

import { formatMoney, formatPercent, formatPrice, formatQuantity, formatRate } from './format.js'

describe('formatMoney', () => {
  it('원화와 달러를 천 단위로 끊는다', () => {
    expect(formatMoney('1234567', 'KRW')).toBe('1,234,567원')
    expect(formatMoney('1234.56', 'USD')).toBe('$1,234.56')
  })

  it('손익은 부호를 붙이고 0에는 붙이지 않는다', () => {
    expect(formatMoney('12345', 'KRW', { signed: true })).toBe('+12,345원')
    expect(formatMoney('-12345', 'KRW', { signed: true })).toBe('-12,345원')
    expect(formatMoney('12.30', 'USD', { signed: true })).toBe('+$12.30')
    expect(formatMoney('-12.30', 'USD', { signed: true })).toBe('-$12.30')
    expect(formatMoney('0', 'KRW', { signed: true })).toBe('0원')
    expect(formatMoney('0.00', 'USD', { signed: true })).toBe('$0.00')
  })

  it('원본 예시값을 표시한다', () => {
    expect(formatMoney('1950.00', 'USD')).toBe('$1,950.00')
    expect(formatMoney('2652000', 'KRW')).toBe('2,652,000원')
    expect(formatMoney('70.00', 'USD', { signed: true })).toBe('+$70.00')
    expect(formatMoney('95200', 'KRW', { signed: true })).toBe('+95,200원')
  })

  it('조 단위도 줄이지 않고 그대로 쓴다', () => {
    expect(formatMoney('1234567890123', 'KRW')).toBe('1,234,567,890,123원')
  })

  it('숫자 문자열이 아니면 -다', () => {
    expect(formatMoney('', 'KRW')).toBe('-')
  })
})

describe('formatPercent', () => {
  it('비율을 % 2자리로 보인다', () => {
    expect(formatPercent('0.035897')).toBe('+3.59%')
    expect(formatPercent('-0.012')).toBe('-1.20%')
    expect(formatPercent('0')).toBe('0.00%')
    expect(formatPercent('-0.00004')).toBe('0.00%')
  })
})

describe('formatRate / formatQuantity / formatPrice', () => {
  it('환율은 2자리로 보인다', () => {
    expect(formatRate('1380.5')).toBe('1,380.50원')
  })

  it('수량은 끝의 0을 지운다', () => {
    expect(formatQuantity('10')).toBe('10')
    expect(formatQuantity('0.500000')).toBe('0.5')
    expect(formatQuantity('1.234567')).toBe('1.234567')
    expect(formatQuantity('1000.000000')).toBe('1,000')
  })

  it('가격은 시장 통화로, 미국 1달러 미만은 4자리로 보인다', () => {
    expect(formatPrice('72500', 'KR')).toBe('72,500원')
    expect(formatPrice('195.12', 'US')).toBe('$195.12')
    expect(formatPrice('195', 'US')).toBe('$195.00')
    expect(formatPrice('0.5', 'US')).toBe('$0.5000')
  })
})
