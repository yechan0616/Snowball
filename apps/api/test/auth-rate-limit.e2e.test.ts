import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { problemDetailsSchema } from '@snowball/contracts'

import { createTestApp, type TestApp } from './test-app'

const LIMIT = 3

let t: TestApp

beforeAll(async () => {
  t = await createTestApp({ env: { AUTH_RATE_LIMIT_PER_MINUTE: String(LIMIT) } })
})

afterAll(async () => {
  await t.app.close()
})

describe('로그인 시도 제한', () => {
  it('IP당 분당 횟수를 넘으면 429 RATE_LIMITED와 Retry-After를 준다', async () => {
    const attempt = () =>
      t
        .withCsrf(t.http().post('/api/v1/auth/sign-in'))
        .send({ email: 'nobody@test.snowball', password: 'wrong password' })

    for (let index = 0; index < LIMIT; index += 1) await attempt().expect(401)
    const res = await attempt().expect(429)

    const problem = problemDetailsSchema.parse(res.body)
    expect(problem.code).toBe('RATE_LIMITED')
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0)
    expect(problem.retryAfterSeconds).toBe(Number(res.headers['retry-after']))
  })

  it('보호되지 않는 다른 경로에는 걸리지 않는다', async () => {
    await t.http().get('/api/health').expect(200)
  })
})
