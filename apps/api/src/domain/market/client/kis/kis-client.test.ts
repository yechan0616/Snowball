import { describe, expect, it } from 'vitest'

import { fakeFetch, jsonResponse } from '../../../../../test/support/fake-fetch'
import { fixtureJson } from '../../../../../test/support/fixtures'
import { MutableClock } from '../../../../../test/support/mutable-clock'
import { KisClient, KisError } from './kis-client'

const CREDENTIALS = { appKey: 'test-key', appSecret: 'test-secret' }
const PATH = '/uapi/domestic-stock/v1/quotations/inquire-price'

function setup(
  onRequest: (url: URL) => Response = () => jsonResponse(fixtureJson('kis/domestic-price.json')),
) {
  const clock = new MutableClock()
  let tokens = 0
  const http = fakeFetch((url) => {
    if (url.pathname === '/oauth2/tokenP') {
      tokens += 1
      return jsonResponse({
        ...(fixtureJson('kis/token.json') as object),
        access_token: `token-${tokens}`,
      })
    }
    return onRequest(url)
  })
  const client = new KisClient(CREDENTIALS, clock, {
    fetch: http.fetch,
    requestsPerSecond: Infinity,
  })
  const requests = () => http.calls.filter((call) => call.url.pathname !== '/oauth2/tokenP')
  return { clock, client, http, requests, tokenCount: () => tokens }
}

const header = (init: RequestInit | undefined, name: string) =>
  (init?.headers as Record<string, string>)[name]

describe('KisClient', () => {
  it('토큰을 한 번 받아 다음 요청에도 쓰고, 키·TR ID를 헤더에 싣는다', async () => {
    const { client, requests, tokenCount } = setup()

    await client.get(PATH, 'FHKST01010100', { FID_INPUT_ISCD: '005930' })
    await client.get(PATH, 'FHKST01010100', { FID_INPUT_ISCD: '000660' })

    expect(tokenCount()).toBe(1)
    const [first] = requests()
    expect(first?.url.searchParams.get('FID_INPUT_ISCD')).toBe('005930')
    expect(header(first?.init, 'authorization')).toBe('Bearer token-1')
    expect(header(first?.init, 'appkey')).toBe('test-key')
    expect(header(first?.init, 'tr_id')).toBe('FHKST01010100')
    expect(header(first?.init, 'custtype')).toBe('P')
  })

  it('동시에 여러 요청이 와도 토큰은 한 번만 받는다', async () => {
    const { client, tokenCount } = setup()

    await Promise.all(Array.from({ length: 5 }, () => client.get(PATH, 'FHKST01010100', {})))

    expect(tokenCount()).toBe(1)
  })

  // token.json expires 2026-12-10 21:00 KST (12:00Z)
  it('만료 10분 전부터는 새 토큰을 받는다', async () => {
    const { clock, client, tokenCount } = setup()
    await client.get(PATH, 'FHKST01010100', {})

    clock.set('2026-12-10T11:49:59.000Z')
    await client.get(PATH, 'FHKST01010100', {})
    expect(tokenCount()).toBe(1)

    clock.set('2026-12-10T11:50:00.000Z')
    await client.get(PATH, 'FHKST01010100', {})
    expect(tokenCount()).toBe(2)
  })

  it('만료된 토큰 응답이면 토큰을 다시 받아 한 번만 재시도한다', async () => {
    let attempts = 0
    const { client, tokenCount } = setup(() => {
      attempts += 1
      return attempts === 1
        ? jsonResponse(fixtureJson('kis/token-expired.json'), 500)
        : jsonResponse(fixtureJson('kis/domestic-price.json'))
    })

    await expect(client.get(PATH, 'FHKST01010100', {})).resolves.toMatchObject({
      stck_prpr: '75000',
    })
    expect(tokenCount()).toBe(2)
    expect(attempts).toBe(2)
  })

  it('rt_cd가 0이 아니면 msg_cd만 담은 KisError를 던진다', async () => {
    const { client } = setup(() => jsonResponse(fixtureJson('kis/invalid-secret.json'), 500))

    const error = await client.get(PATH, 'FHKST01010100', {}).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(KisError)
    expect((error as KisError).code).toBe('EGW00304')
    expect((error as KisError).message).not.toContain('appSecret')
  })

  it('토큰 발급이 거절되면 error_code를 담아 던지고 요청은 보내지 않는다', async () => {
    const http = fakeFetch(() => jsonResponse(fixtureJson('kis/token-error.json'), 403))
    const client = new KisClient(CREDENTIALS, new MutableClock(), { fetch: http.fetch })

    const error = await client.get(PATH, 'FHKST01010100', {}).catch((e: unknown) => e)

    expect((error as KisError).code).toBe('EGW00103')
    expect(http.calls).toHaveLength(1)
  })
})
