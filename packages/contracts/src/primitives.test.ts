import { describe, expect, it } from 'vitest'

import { decimalString, symbolSchema } from './primitives.js'

const reasons = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((issue) => issue.message) ?? []

describe('decimalString', () => {
  const price = decimalString({ scale: 4, max: '1000000' })

  it('숫자 문자열을 받는다', () => {
    expect(price.safeParse('195').success).toBe(true)
    expect(price.safeParse('195.1234').success).toBe(true)
  })

  it('숫자 JSON 값과 형식이 틀린 문자열은 거절한다', () => {
    expect(price.safeParse(195).success).toBe(false)
    for (const value of ['1,000', '1e3', '-1', ' 1', '']) {
      expect(reasons(price.safeParse(value))).toEqual(['invalid_decimal'])
    }
  })

  it('소수 자리수와 범위를 확인한다', () => {
    expect(reasons(price.safeParse('1.12345'))).toEqual(['too_many_decimals'])
    expect(reasons(price.safeParse('0'))).toEqual(['too_small'])
    expect(reasons(price.safeParse('1000000.01'))).toEqual(['too_big'])
  })
})

describe('symbolSchema', () => {
  it('국내 코드와 미국 티커를 받는다', () => {
    for (const symbol of ['005930', '0120G0', 'AAPL', 'BRK.B']) {
      expect(symbolSchema.safeParse(symbol).success).toBe(true)
    }
  })

  it('소문자와 공백은 거절한다', () => {
    expect(symbolSchema.safeParse('aapl').success).toBe(false)
    expect(symbolSchema.safeParse('AA PL').success).toBe(false)
  })
})
