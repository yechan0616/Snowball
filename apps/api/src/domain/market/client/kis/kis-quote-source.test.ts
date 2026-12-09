import { describe, expect, it } from 'vitest'

import { fakeFetch, jsonResponse } from '../../../../../test/support/fake-fetch'
import { fixtureJson } from '../../../../../test/support/fixtures'
import { MutableClock } from '../../../../../test/support/mutable-clock'
import { KisClient, KisError } from './kis-client'
import { KisQuoteSource } from './kis-quote-source'

function setup(quoteFixture: string) {
  const clock = new MutableClock()
  const http = fakeFetch((url) =>
    url.pathname === '/oauth2/tokenP'
      ? jsonResponse(fixtureJson('kis/token.json'))
      : jsonResponse(fixtureJson(quoteFixture)),
  )
  const client = new KisClient({ appKey: 'k', appSecret: 's' }, clock, {
    fetch: http.fetch,
    requestsPerSecond: Infinity,
  })
  const request = () => http.calls.find((call) => call.url.pathname !== '/oauth2/tokenP')
  return { clock, source: new KisQuoteSource(client, clock), request }
}

describe('KisQuoteSource', () => {
  it('국내 현재가는 stck_prpr, 전일 종가는 기준가 stck_sdpr로 읽는다', async () => {
    const { clock, source, request } = setup('kis/domestic-price.json')

    const quote = await source.getQuote({ market: 'KR', symbol: '005930', exchange: 'KOSPI' })

    expect(quote).toEqual({ price: '75000', previousClose: '72500', asOf: clock.now() })
    expect(request()?.url.pathname).toBe('/uapi/domestic-stock/v1/quotations/inquire-price')
    expect(request()?.url.searchParams.get('FID_COND_MRKT_DIV_CODE')).toBe('J')
    expect(request()?.url.searchParams.get('FID_INPUT_ISCD')).toBe('005930')
  })

  it('해외는 종목의 거래소 코드로 요청하고 뒤쪽 0을 지운다', async () => {
    const { source, request } = setup('kis/overseas-price.json')

    const quote = await source.getQuote({ market: 'US', symbol: 'AAPL', exchange: 'NASDAQ' })

    expect(quote).toMatchObject({ price: '202', previousClose: '199.58' })
    expect(request()?.url.pathname).toBe('/uapi/overseas-price/v1/quotations/price')
    expect(request()?.url.searchParams.get('EXCD')).toBe('NAS')
    expect(request()?.url.searchParams.get('SYMB')).toBe('AAPL')
  })

  it.each([
    ['NYSE', 'NYS'],
    ['AMEX', 'AMS'],
  ] as const)('%s는 %s로 요청한다', async (exchange, code) => {
    const { source, request } = setup('kis/overseas-price.json')

    await source.getQuote({ market: 'US', symbol: 'KO', exchange })

    expect(request()?.url.searchParams.get('EXCD')).toBe(code)
  })

  it('점으로 저장한 클래스 주식은 KIS 표기(슬래시)로 요청한다', async () => {
    const { source, request } = setup('kis/overseas-price.json')

    await source.getQuote({ market: 'US', symbol: 'BRK.B', exchange: 'NYSE' })

    expect(request()?.url.searchParams.get('SYMB')).toBe('BRK/B')
  })

  it('체결가가 비어 있으면 시세 없음으로 던진다', async () => {
    const { source } = setup('kis/overseas-price-no-trade.json')

    await expect(
      source.getQuote({ market: 'US', symbol: 'AAPL', exchange: 'NASDAQ' }),
    ).rejects.toBeInstanceOf(KisError)
  })
})
