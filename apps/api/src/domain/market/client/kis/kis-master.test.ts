import { describe, expect, it } from 'vitest'

import { fixtureText } from '../../../../../test/support/fixtures'
import { parseKrMaster, parseUsMaster } from './kis-master'

describe('parseKrMaster', () => {
  it('KOSPI 파일에서 주식·ETF만 남기고 수익증권·ETN·신주인수권은 뺀다', () => {
    const items = parseKrMaster(fixtureText('kis/kospi_code.mst.txt'), 'KOSPI')

    expect(items.map((item) => [item.symbol, item.name])).toEqual([
      ['005930', '삼성전자'],
      ['069500', 'KODEX 200'],
    ])
    expect(items[0]).toEqual({
      market: 'KR',
      symbol: '005930',
      exchange: 'KOSPI',
      name: '삼성전자',
      nameEn: null,
    })
  })

  it('KOSDAQ 파일은 끝 필드 길이가 달라도 같은 방식으로 읽는다', () => {
    const items = parseKrMaster(fixtureText('kis/kosdaq_code.mst.txt'), 'KOSDAQ')

    expect(items.map((item) => [item.symbol, item.exchange])).toEqual([
      ['900110', 'KOSDAQ'],
      ['247540', 'KOSDAQ'],
    ])
    expect(items[1]?.name).toBe('에코프로비엠')
  })
})

describe('parseUsMaster', () => {
  it('한글명을 이름으로, 영문명을 nameEn으로 둔다', () => {
    const items = parseUsMaster(fixtureText('kis/nasmst.cod.txt'), 'NASDAQ')

    expect(items).toContainEqual({
      market: 'US',
      symbol: 'AAPL',
      exchange: 'NASDAQ',
      name: '애플',
      nameEn: 'APPLE INC',
    })
    expect(items.map((item) => item.symbol)).toEqual(['AAPL', 'QQQ'])
  })

  it('슬래시가 든 클래스 주식 코드는 점으로 바꿔 저장한다', () => {
    const items = parseUsMaster(fixtureText('kis/nysmst.cod.txt'), 'NYSE')

    expect(items.map((item) => item.symbol)).toEqual(['BRK.B', 'KO'])
  })
})
