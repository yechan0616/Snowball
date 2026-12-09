import { describe, expect, it } from 'vitest'

import { trendOf } from './trend.js'

describe('trendOf', () => {
  it('부호로 상승·하락·보합을 정한다', () => {
    expect(trendOf('70.00')).toBe('up')
    expect(trendOf('-0.01')).toBe('down')
    expect(trendOf('0.00')).toBe('flat')
    expect(trendOf('-0')).toBe('flat')
  })

  it('값이 없거나 숫자가 아니면 보합이다', () => {
    expect(trendOf(null)).toBe('flat')
    expect(trendOf(undefined)).toBe('flat')
    expect(trendOf('')).toBe('flat')
  })
})
