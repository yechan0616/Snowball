import { describe, expect, it } from 'vitest'

import { instrumentKeySchema, instrumentSearchQuerySchema } from './market.js'

describe('instrumentSearchQuerySchema', () => {
  it('쿼리 문자열의 limit을 숫자로 바꾸고 기본값은 20이다', () => {
    expect(instrumentSearchQuerySchema.parse({ q: ' 삼성 ', limit: '5' })).toEqual({
      q: '삼성',
      limit: 5,
    })
    expect(instrumentSearchQuerySchema.parse({ q: 'AAPL', market: 'US' }).limit).toBe(20)
  })

  it('빈 검색어, 30자 초과, limit 20 초과는 거절한다', () => {
    expect(instrumentSearchQuerySchema.safeParse({ q: '  ' }).success).toBe(false)
    expect(instrumentSearchQuerySchema.safeParse({ q: 'a'.repeat(31) }).success).toBe(false)
    expect(instrumentSearchQuerySchema.safeParse({ q: 'a', limit: '21' }).success).toBe(false)
  })
})

describe('instrumentKeySchema', () => {
  it('경로의 시장·심볼을 시장 규칙으로 확인한다', () => {
    expect(instrumentKeySchema.safeParse({ market: 'KR', symbol: '005930' }).success).toBe(true)
    expect(instrumentKeySchema.safeParse({ market: 'KR', symbol: '5930' }).success).toBe(false)
    expect(instrumentKeySchema.safeParse({ market: 'kr', symbol: '005930' }).success).toBe(false)
  })
})
