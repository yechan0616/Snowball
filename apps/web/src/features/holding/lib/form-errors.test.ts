import { describe, expect, it } from 'vitest'

import { toHoldingFieldErrors } from './form-errors'

describe('toHoldingFieldErrors', () => {
  it('평단가·수량·메모 오류를 칸별 문구로 바꾼다', () => {
    expect(
      toHoldingFieldErrors([
        { field: 'avgPrice', reason: 'too_many_decimals' },
        { field: 'quantity', reason: 'too_small' },
        { field: 'memo', reason: 'too_big' },
      ]),
    ).toEqual({
      avgPrice: '소수 자리가 너무 많아요.',
      quantity: '0보다 큰 값을 넣어 주세요.',
      memo: '메모는 40자 이하예요.',
    })
  })

  it('칸마다 첫 오류만, 모르는 이유는 기본 문구, 모르는 칸은 버린다', () => {
    expect(
      toHoldingFieldErrors([
        { field: 'avgPrice', reason: 'weird' },
        { field: 'avgPrice', reason: 'too_big' },
        { field: 'symbol', reason: 'invalid_symbol' },
      ]),
    ).toEqual({ avgPrice: '숫자만 넣어 주세요.' })
  })
})
