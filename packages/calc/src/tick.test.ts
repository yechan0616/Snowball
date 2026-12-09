import { describe, expect, it } from 'vitest'

import { sliderPrice, sliderRatio, snapToTick, tickSize } from './tick.js'

describe('tickSize', () => {
  it.each([
    ['1999', '1'],
    ['2000', '5'],
    ['4999', '5'],
    ['5000', '10'],
    ['19999', '10'],
    ['20000', '50'],
    ['49999', '50'],
    ['50000', '100'],
    ['199999', '100'],
    ['200000', '500'],
    ['499999', '500'],
    ['500000', '1000'],
  ])('국내 %s원의 호가 단위는 %s원이다', (price, tick) => {
    expect(tickSize('KR', price)).toBe(tick)
  })

  it('미국은 1달러 이상 0.01, 미만 0.0001이다', () => {
    expect(tickSize('US', '0.9999')).toBe('0.0001')
    expect(tickSize('US', '1')).toBe('0.01')
  })
})

describe('snapToTick', () => {
  it('가까운 호가로 맞추고 한가운데면 아래로 간다', () => {
    expect(snapToTick('KR', '72530')).toBe('72500')
    expect(snapToTick('KR', '72551')).toBe('72600')
    expect(snapToTick('KR', '72550')).toBe('72500')
    expect(snapToTick('KR', '4997.5')).toBe('4995')
  })

  it('미국은 2자리, 1달러 미만은 4자리로 맞춘다', () => {
    expect(snapToTick('US', '212.405')).toBe('212.40')
    expect(snapToTick('US', '212.4051')).toBe('212.41')
    expect(snapToTick('US', '0.12345')).toBe('0.1234')
  })
})

describe('sliderPrice', () => {
  it('기준가 대비 변화율로 가격을 고르고 호가에 맞춘다', () => {
    expect(sliderPrice('202', '0.05', 'US')).toBe('212.10')
    expect(sliderPrice('75000', '0.035', 'KR')).toBe('77600')
  })

  it('범위 끝(-50%, +100%)을 넘지 않는다', () => {
    expect(sliderPrice('202', '-0.5', 'US')).toBe('101.00')
    expect(sliderPrice('202', '-0.9', 'US')).toBe('101.00')
    expect(sliderPrice('202', '1', 'US')).toBe('404.00')
    expect(sliderPrice('202', '5', 'US')).toBe('404.00')
  })

  it('기준가가 없거나 0이면 null이다', () => {
    expect(sliderPrice(null, '0.1', 'US')).toBeNull()
    expect(sliderPrice('0', '0.1', 'US')).toBeNull()
  })
})

describe('sliderRatio', () => {
  it('가격을 기준가 대비 변화율로 바꾸고 범위로 자른다', () => {
    expect(sliderRatio('202', '212.10')).toBe('0.050000')
    expect(sliderRatio('202', '1000')).toBe('1.000000')
    expect(sliderRatio('202', '1')).toBe('-0.500000')
  })
})
