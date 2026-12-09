import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { problemDetailsSchema, sessionSchema } from '@snowball/contracts'

import { cookieValue } from './support/cookies'
import { createTestApp, type TestApp } from './test-app'

let t: TestApp

beforeAll(async () => {
  t = await createTestApp({ env: { DEV_SIGN_IN_ENABLED: 'true', GOOGLE_ENABLED: 'false' } })
})

afterAll(async () => {
  await t.app.close()
})

describe('개발 로그인 (켜져 있을 때)', () => {
  it('key로 dev:key 사용자를 만들고 세션 쿠키를 준다', async () => {
    const res = await t
      .withCsrf(t.http().post('/api/v1/auth/dev'))
      .send({ key: 'demo' })
      .expect(200)

    expect(sessionSchema.parse(res.body).user.name).toBe('demo')
    expect(cookieValue(res, 'snowball_session')).toMatch(/^sb_/)
  })

  it('key 형식이 틀리면 400이다', async () => {
    await t.withCsrf(t.http().post('/api/v1/auth/dev')).send({ key: 'Demo!' }).expect(400)
  })

  it('Google 로그인이 꺼져 있으면 503 AUTH_GOOGLE_UNAVAILABLE이다', async () => {
    const res = await t
      .withCsrf(t.http().post('/api/v1/auth/google'))
      .send({ credential: 'x', nonce: 'y' })
      .expect(503)

    expect(problemDetailsSchema.parse(res.body).code).toBe('AUTH_GOOGLE_UNAVAILABLE')
  })
})
