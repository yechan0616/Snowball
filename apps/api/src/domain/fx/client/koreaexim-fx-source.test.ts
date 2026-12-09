import { describe, expect, it } from 'vitest'

import { fakeFetch, jsonResponse } from '../../../../test/support/fake-fetch'
import { fixtureJson } from '../../../../test/support/fixtures'
import { MutableClock } from '../../../../test/support/mutable-clock'
import { KoreaEximFxSource } from './koreaexim-fx-source'

const NOTICE = fixtureJson('koreaexim/notice.json')

function setup(byDate: Record<string, unknown>) {
  const clock = new MutableClock()
  const http = fakeFetch((url) =>
    jsonResponse(byDate[url.searchParams.get('searchdate') ?? ''] ?? []),
  )
  const source = new KoreaEximFxSource('test-auth-key', clock, { fetch: http.fetch })
  const dates = () => http.calls.map((call) => call.url.searchParams.get('searchdate'))
  return { clock, source, http, dates }
}

describe('KoreaEximFxSource', () => {
  it('오늘 고시된 USD 매매기준율을 쉼표 없이 돌려준다', async () => {
    const { source, http } = setup({ '20261209': NOTICE })

    await expect(source.getUsdKrw()).resolves.toEqual({ rate: '1066.9', noticeDate: '2026-12-09' })
    const params = http.calls[0]?.url.searchParams
    expect(params?.get('authkey')).toBe('test-auth-key')
    expect(params?.get('data')).toBe('AP01')
  })

  it('고시 전·휴일이라 비어 있으면 전날로 거슬러 조회한다', async () => {
    const { source, dates } = setup({ '20261205': NOTICE, '20261208': null })

    await expect(source.getUsdKrw()).resolves.toEqual({ rate: '1066.9', noticeDate: '2026-12-05' })
    expect(dates()).toEqual(['20261209', '20261208', '20261207', '20261206', '20261205'])
  })

  it('지난 날짜의 결과는 기억해서 다음에는 오늘만 다시 조회한다', async () => {
    const { source, dates } = setup({ '20261205': NOTICE })
    await source.getUsdKrw()

    await source.getUsdKrw()

    expect(dates().slice(5)).toEqual(['20261209'])
  })

  it('7일 넘게 고시가 없으면 실패한다', async () => {
    const { source, dates } = setup({})

    await expect(source.getUsdKrw()).rejects.toThrow(/7 days/)
    expect(dates()).toHaveLength(8)
  })

  it('인증 오류(result 3)는 거슬러 조회하지 않고 바로 실패한다', async () => {
    const { source, dates } = setup({ '20261209': fixtureJson('koreaexim/auth-error.json') })

    await expect(source.getUsdKrw()).rejects.toThrow(/result 3/)
    expect(dates()).toEqual(['20261209'])
  })

  it('오류 메시지에 인증키를 넣지 않는다', async () => {
    const { source } = setup({ '20261209': fixtureJson('koreaexim/auth-error.json') })

    const error = await source.getUsdKrw().catch((e: unknown) => e)

    expect(String(error)).not.toContain('test-auth-key')
  })
})
