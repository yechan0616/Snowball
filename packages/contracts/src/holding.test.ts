import { describe, expect, expectTypeOf, it } from 'vitest'
import type { z } from 'zod'

import { evaluate, summarize, type Evaluation, type Summary } from '@snowball/calc'

import {
  createHoldingSchema,
  evaluationSchema,
  holdingTotalsSchema,
  updateHoldingSchema,
} from './holding.js'

const issuesOf = (result: { success: boolean; error?: z.ZodError }) =>
  result.error?.issues.map((issue) => `${issue.path.join('.')}:${issue.message}`) ?? []

const krHolding = { market: 'KR', symbol: '005930', avgPrice: '72500.5', quantity: '10' }
const usHolding = { market: 'US', symbol: 'BRK.B', avgPrice: '195.1234', quantity: '0.5' }

describe('createHoldingSchema', () => {
  it('국내·미국 보유 종목을 받고 메모 기본값은 null이다', () => {
    expect(createHoldingSchema.parse(krHolding)).toEqual({ ...krHolding, memo: null })
    expect(createHoldingSchema.parse(usHolding).memo).toBeNull()
  })

  it('평단가 자리수는 시장 규칙을 따른다 (국내 2자리, 미국 4자리)', () => {
    expect(
      issuesOf(createHoldingSchema.safeParse({ ...krHolding, avgPrice: '72500.123' })),
    ).toEqual(['avgPrice:too_many_decimals'])
    expect(issuesOf(createHoldingSchema.safeParse({ ...usHolding, avgPrice: '1.12345' }))).toEqual([
      'avgPrice:too_many_decimals',
    ])
  })

  it('평단가 최대값은 통화를 따른다', () => {
    expect(createHoldingSchema.safeParse({ ...krHolding, avgPrice: '100000000' }).success).toBe(
      true,
    )
    expect(
      issuesOf(createHoldingSchema.safeParse({ ...usHolding, avgPrice: '1000000.01' })),
    ).toEqual(['avgPrice:too_big'])
  })

  it('심볼 형식은 시장 규칙을 따른다', () => {
    expect(issuesOf(createHoldingSchema.safeParse({ ...krHolding, symbol: 'AAPL' }))).toEqual([
      'symbol:invalid_symbol',
    ])
    expect(issuesOf(createHoldingSchema.safeParse({ ...usHolding, symbol: '005930' }))).toEqual([
      'symbol:invalid_symbol',
    ])
    expect(issuesOf(createHoldingSchema.safeParse({ ...usHolding, symbol: 'aapl' }))).toEqual([
      'symbol:invalid_symbol',
    ])
  })

  it('숫자 JSON 값은 받지 않는다', () => {
    expect(createHoldingSchema.safeParse({ ...krHolding, quantity: 10 }).success).toBe(false)
  })

  it('수량은 6자리까지, 0은 안 된다', () => {
    expect(
      issuesOf(createHoldingSchema.safeParse({ ...krHolding, quantity: '0.0000001' })),
    ).toEqual(['quantity:too_many_decimals'])
    expect(issuesOf(createHoldingSchema.safeParse({ ...krHolding, quantity: '0' }))).toEqual([
      'quantity:too_small',
    ])
  })

  it('메모는 제어 문자와 앞뒤 공백을 지우고 비면 null이다', () => {
    expect(createHoldingSchema.parse({ ...krHolding, memo: '  장기\u0007 보유 ' }).memo).toBe(
      '장기 보유',
    )
    expect(createHoldingSchema.parse({ ...krHolding, memo: '   ' }).memo).toBeNull()
    expect(createHoldingSchema.safeParse({ ...krHolding, memo: 'a'.repeat(41) }).success).toBe(
      false,
    )
  })
})

describe('updateHoldingSchema', () => {
  it('보낸 필드만 남기고, memo의 null은 지운다는 뜻으로 남긴다', () => {
    expect(updateHoldingSchema.parse({ quantity: '3' })).toEqual({ quantity: '3' })
    expect(updateHoldingSchema.parse({ memo: null })).toEqual({ memo: null })
  })

  it('빈 수정은 거절한다', () => {
    expect(issuesOf(updateHoldingSchema.safeParse({}))).toEqual([':empty_patch'])
  })
})

describe('계산 결과와 응답 스키마', () => {
  it('calc evaluate 결과가 evaluationSchema와 맞는다', () => {
    const loss = evaluate({
      market: 'US',
      avgPrice: '202',
      quantity: '10',
      price: '195',
      fxRate: '1360',
    })

    expect(evaluationSchema.parse(loss)).toEqual(loss)
  })

  it('calc summarize 결과가 holdingTotalsSchema와 맞는다', () => {
    const totals = summarize(
      [
        { market: 'KR', avgPrice: '72500', quantity: '10', price: '75000' },
        { market: 'US', avgPrice: '195', quantity: '10', price: null },
      ],
      null,
    )

    expect(holdingTotalsSchema.parse(totals)).toEqual(totals)
  })

  it('타입이 calc와 같다', () => {
    expectTypeOf<z.infer<typeof evaluationSchema>>().toEqualTypeOf<Evaluation>()
    expectTypeOf<z.infer<typeof holdingTotalsSchema>>().toEqualTypeOf<Summary>()
  })
})
