import { afterEach, describe, expect, it, vi } from 'vitest'

import { ApiError, apiFetch } from './client'

const problem = (status: number, code: string) =>
  new Response(
    JSON.stringify({
      type: 'about:blank',
      title: 'Error',
      status,
      detail: 'detail',
      instance: '/api/v1/holdings',
      code,
      timestamp: '2026-12-09T01:00:00.000Z',
    }),
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  )

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('apiFetch', () => {
  it('쓰기 요청에 CSRF 쿠키 값을 헤더로 붙인다', async () => {
    vi.stubGlobal('document', { cookie: 'other=1; XSRF-TOKEN=abc%3D' })
    const fetchMock = vi.fn().mockResolvedValue(json({ id: '1' }, 201))
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/api/v1/holdings', { method: 'POST', body: { a: 1 } })

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit
    expect(new Headers(init.headers).get('X-XSRF-TOKEN')).toBe('abc=')
    expect(init.credentials).toBe('same-origin')
  })

  it('CSRF_TOKEN_INVALID면 토큰을 다시 받고 한 번 재시도한다', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(problem(403, 'CSRF_TOKEN_INVALID'))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/api/v1/holdings/1', { method: 'DELETE' })

    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(fetchMock.mock.calls[1]?.[0]).toBe('/api/v1/auth/csrf')
  })

  it('Problem Details를 ApiError로 바꾼다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(problem(409, 'HOLDING_DUPLICATE')))

    const error = await apiFetch('/api/v1/holdings').catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 409, code: 'HOLDING_DUPLICATE' })
  })

  it('Problem Details가 아닌 오류는 INTERNAL_ERROR로 본다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('bad gateway', { status: 502 })))

    await expect(apiFetch('/api/v1/me')).rejects.toMatchObject({ code: 'INTERNAL_ERROR' })
  })

  it('쿼리에서 undefined는 뺀다', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json([]))
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/api/v1/instruments', { query: { q: '삼성', market: undefined, limit: 20 } })

    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/v1/instruments?q=%EC%82%BC%EC%84%B1&limit=20')
  })
})
