import { describe, expect, it } from 'vitest'

import { compare, isDecimalString, scaleOf, toBig, toFixed, trimDecimal } from './decimal.js'

describe('decimal', () => {
  it('숫자와 점 하나만 받는다', () => {
    expect(isDecimalString('195')).toBe(true)
    expect(isDecimalString('195.1234')).toBe(true)
    expect(isDecimalString('1,000')).toBe(false)
    expect(isDecimalString('1e3')).toBe(false)
    expect(isDecimalString('-1')).toBe(false)
    expect(isDecimalString(' 1')).toBe(false)
    expect(isDecimalString('1.')).toBe(false)
  })

  it('소수 자리수를 센다', () => {
    expect(scaleOf('195')).toBe(0)
    expect(scaleOf('195.120')).toBe(3)
  })

  it('부동소수점 오차 없이 계산한다', () => {
    expect(toFixed(toBig('0.1').times(3), 1)).toBe('0.3')
    expect(toFixed(toBig('19.99').times(3), 2)).toBe('59.97')
  })

  it('반올림은 0에서 먼 쪽이고 음수 0은 0으로 바꾼다', () => {
    expect(toFixed(toBig('2.5'), 0)).toBe('3')
    expect(toFixed(toBig('-2.5'), 0)).toBe('-3')
    expect(toFixed(toBig('-0.4'), 0)).toBe('0')
  })

  it('지수 표기 없이 쓴다', () => {
    expect(toFixed(toBig('0.000001'), 6)).toBe('0.000001')
  })

  it('크기를 비교한다', () => {
    expect(compare('10', '9.99')).toBe(1)
  })

  it('DB numeric 값의 끝자리 0을 정리한다', () => {
    expect(trimDecimal('195.0000')).toBe('195')
    expect(trimDecimal('0.500000')).toBe('0.5')
    expect(trimDecimal('72500.10')).toBe('72500.1')
    expect(trimDecimal('100')).toBe('100')
    expect(trimDecimal('0.000000')).toBe('0')
  })
})
