import { describe, expect, it } from 'vitest'

import { sanitizeDecimal } from './decimal-input'

describe('sanitizeDecimal', () => {
  it('숫자와 점 하나만 남긴다', () => {
    expect(sanitizeDecimal('1,000', 2)).toBe('1000')
    expect(sanitizeDecimal(' 195.5 원', 2)).toBe('195.5')
    expect(sanitizeDecimal('1.2.3', 4)).toBe('1.23')
    expect(sanitizeDecimal('-5', 2)).toBe('5')
  })

  it('소수 자리수를 넘으면 자른다', () => {
    expect(sanitizeDecimal('195.12345', 4)).toBe('195.1234')
    expect(sanitizeDecimal('72500.5', 0)).toBe('72500')
  })

  it('입력 중인 끝의 점은 남기고, 점으로 시작하면 0을 붙인다', () => {
    expect(sanitizeDecimal('195.', 2)).toBe('195.')
    expect(sanitizeDecimal('.5', 2)).toBe('0.5')
  })

  it('지수 표기는 숫자만 남는다', () => {
    expect(sanitizeDecimal('1e3', 2)).toBe('13')
  })
})
