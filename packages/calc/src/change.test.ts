import { describe, expect, it } from 'vitest'

import { priceChange } from './change.js'

describe('priceChange', () => {
  it('전일 종가 대비 등락과 등락률을 준다', () => {
    expect(priceChange('KR', '75000', '72500')).toEqual({
      change: '2500',
      changeRate: '0.034483',
    })
    expect(priceChange('US', '195.5', '202')).toEqual({
      change: '-6.5000',
      changeRate: '-0.032178',
    })
  })

  it('전일 종가가 없거나 0이면 등락률은 null이다', () => {
    expect(priceChange('US', '1', null)).toEqual({ change: null, changeRate: null })
    expect(priceChange('KR', '100', '0')).toEqual({ change: '100', changeRate: null })
  })
})
