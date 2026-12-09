import { describe, expect, it } from 'vitest'

import { toKrw, toUsd } from './convert.js'

describe('toKrw / toUsd', () => {
  it('달러를 원화 0자리로 바꾼다', () => {
    expect(toKrw('70.00', '1360')).toBe('95200')
    expect(toKrw('0.37', '1380.50')).toBe('511')
  })

  it('음수 손익도 바꾼다', () => {
    expect(toKrw('-70.00', '1360')).toBe('-95200')
  })

  it('원화를 달러 2자리로 바꾼다', () => {
    expect(toUsd('95200', '1360')).toBe('70.00')
    expect(toUsd('1000', '1380.50')).toBe('0.72')
  })

  it('환율이 0이거나 잘못되면 null이다', () => {
    expect(toUsd('1000', '0')).toBeNull()
    expect(toKrw('1', '')).toBeNull()
  })
})
