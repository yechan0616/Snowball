import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { meSchema, nonceSchema, problemDetailsSchema, sessionSchema } from '@snowball/contracts'

import { cookieValue, setCookies } from './support/cookies'
import { createTestApp, type TestApp } from './test-app'

let t: TestApp

beforeAll(async () => {
  t = await createTestApp()
})

afterAll(async () => {
  await t.app.close()
})

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

const codeOf = (body: unknown) => problemDetailsSchema.parse(body).code

const issueNonce = async () => {
  const res = await t.withCsrf(t.http().post('/api/v1/auth/google/nonce')).expect(200)
  return nonceSchema.parse(res.body).nonce
}

const googleSignIn = (credential: string, nonce: string) =>
  t.withCsrf(t.http().post('/api/v1/auth/google')).send({ credential, nonce })

const signInNewUser = async (sub: string) => {
  const nonce = await issueNonce()
  const credential = await t.google.sign({
    sub,
    nonce,
    name: ' Yechan\u0007 ',
    email: 'a@b.c',
    emailVerified: true,
  })
  const res = await googleSignIn(credential, nonce).expect(200)
  return { res, token: cookieValue(res, 'snowball_session') }
}

describe('CSRF 쿠키', () => {
  it('GET /auth/csrf가 JS에서 읽을 수 있는 XSRF-TOKEN 쿠키를 준다', async () => {
    const res = await t.http().get('/api/v1/auth/csrf').expect(204)

    const cookie = setCookies(res).find((value) => value.startsWith('XSRF-TOKEN='))
    expect(cookie).toMatch(/SameSite=Lax/)
    expect(cookie).not.toMatch(/HttpOnly/)
  })
})

describe('Google 로그인', () => {
  it('처음 로그인하면 사용자를 만들고 HttpOnly 세션 쿠키를 준다', async () => {
    const { res, token } = await signInNewUser('google-first')

    const session = sessionSchema.parse(res.body)
    expect(session.isNewUser).toBe(true)
    expect(session.user).toMatchObject({ name: 'Yechan', email: 'a@b.c' })
    expect(session.expiresAt).toBe(new Date(t.clock.now().getTime() + 180 * DAY).toISOString())
    expect(token).toMatch(/^sb_/)
    const cookie = setCookies(res).find((value) => value.startsWith('snowball_session='))
    expect(cookie).toMatch(/HttpOnly/)
    expect(cookie).toMatch(/SameSite=Lax/)
    expect(JSON.stringify(res.body)).not.toContain(token ?? 'missing')
    expect(res.headers['cache-control']).toBe('no-store')
  })

  it('같은 sub로 다시 로그인하면 같은 사용자다', async () => {
    const first = await signInNewUser('google-again')
    const second = await signInNewUser('google-again')

    expect(second.res.body.isNewUser).toBe(false)
    expect(second.res.body.user.id).toBe(first.res.body.user.id)
  })

  it('세션 쿠키로 내 정보를 읽는다', async () => {
    const { token } = await signInNewUser('google-me')

    const res = await t
      .http()
      .get('/api/v1/me')
      .set('Cookie', `snowball_session=${token}`)
      .expect(200)

    expect(meSchema.parse(res.body).name).toBe('Yechan')
  })

  it('확인되지 않은 이메일은 저장하지 않는다', async () => {
    const nonce = await issueNonce()
    const credential = await t.google.sign({
      sub: 'google-unverified',
      nonce,
      email: 'x@y.z',
      emailVerified: false,
    })

    const res = await googleSignIn(credential, nonce).expect(200)

    expect(res.body.user.email).toBeNull()
  })

  it.each([
    ['aud가 다르면', { audience: 'other-client' }],
    ['iss가 다르면', { issuer: 'https://evil.example.com' }],
    ['만료됐으면', { expiresInSeconds: -1 }],
    ['모르는 kid면', { keyId: 'unknown' }],
  ])('%s 401 AUTH_GOOGLE_TOKEN_INVALID다', async (_label, options) => {
    const nonce = await issueNonce()
    const credential = await t.google.sign({ nonce, ...options })

    const res = await googleSignIn(credential, nonce).expect(401)

    expect(codeOf(res.body)).toBe('AUTH_GOOGLE_TOKEN_INVALID')
  })

  it('다른 키로 서명했으면 401이다', async () => {
    const nonce = await issueNonce()
    const credential = await t.google.sign({ nonce }, true)

    expect(codeOf((await googleSignIn(credential, nonce).expect(401)).body)).toBe(
      'AUTH_GOOGLE_TOKEN_INVALID',
    )
  })

  it('토큰의 nonce가 보낸 nonce와 다르면 401이다', async () => {
    const nonce = await issueNonce()
    const credential = await t.google.sign({ nonce: 'other-nonce' })

    expect(codeOf((await googleSignIn(credential, nonce).expect(401)).body)).toBe(
      'AUTH_GOOGLE_TOKEN_INVALID',
    )
  })

  it('쓴 nonce를 다시 쓰면 401 AUTH_NONCE_INVALID다', async () => {
    const nonce = await issueNonce()
    const credential = await t.google.sign({ sub: 'google-replay', nonce })
    await googleSignIn(credential, nonce).expect(200)

    const res = await googleSignIn(credential, nonce).expect(401)

    expect(codeOf(res.body)).toBe('AUTH_NONCE_INVALID')
  })

  it('발급하지 않았거나 10분이 지난 nonce는 401 AUTH_NONCE_INVALID다', async () => {
    const forged = await t.google.sign({ nonce: 'never-issued' })
    expect(codeOf((await googleSignIn(forged, 'never-issued').expect(401)).body)).toBe(
      'AUTH_NONCE_INVALID',
    )

    const nonce = await issueNonce()
    t.clock.advance(10 * MINUTE)
    const credential = await t.google.sign({ nonce })
    expect(codeOf((await googleSignIn(credential, nonce).expect(401)).body)).toBe(
      'AUTH_NONCE_INVALID',
    )
  })

  it('CSRF 토큰 없는 로그인 요청은 403이다', async () => {
    const res = await t
      .http()
      .post('/api/v1/auth/google')
      .send({ credential: 'x', nonce: 'y' })
      .expect(403)

    expect(codeOf(res.body)).toBe('CSRF_TOKEN_INVALID')
  })
})

describe('세션', () => {
  it('로그아웃하면 쿠키가 만료되고 그 토큰으로는 401이다', async () => {
    const user = await t.asUser()

    const res = await user.write('post', '/api/v1/auth/sign-out').expect(204)

    expect(setCookies(res).join()).toMatch(/snowball_session=;/)
    await user.get('/api/v1/me').expect(401)
  })

  it('잘못된 세션 쿠키로 보호 경로를 부르면 401과 함께 쿠키를 지운다', async () => {
    const res = await t
      .http()
      .get('/api/v1/me')
      .set('Cookie', 'snowball_session=sb_forged')
      .expect(401)

    expect(codeOf(res.body)).toBe('UNAUTHORIZED')
    expect(setCookies(res).join()).toMatch(/snowball_session=;/)
  })

  it('30일 동안 쓰지 않으면 만료된다', async () => {
    const user = await t.asUser()

    t.clock.advance(30 * DAY - 1)
    await user.get('/api/v1/me').expect(200)

    t.clock.advance(30 * DAY)
    await user.get('/api/v1/me').expect(401)
  })

  it('계속 써도 180일이 지나면 만료된다', async () => {
    const user = await t.asUser()

    for (let day = 20; day <= 160; day += 20) {
      t.clock.advance(20 * DAY)
      await user.get('/api/v1/me').expect(200)
    }
    t.clock.advance(19 * DAY)
    await user.get('/api/v1/me').expect(200)

    t.clock.advance(1 * DAY)
    await user.get('/api/v1/me').expect(401)
  })

  it('다시 로그인하면 이전 세션은 지워진다', async () => {
    const { token: first } = await signInNewUser('google-rotate')
    const nonce = await issueNonce()
    const credential = await t.google.sign({ sub: 'google-rotate', nonce })

    await t
      .http()
      .post('/api/v1/auth/google')
      .set('Cookie', `XSRF-TOKEN=test-csrf-token; snowball_session=${first}`)
      .set('X-XSRF-TOKEN', 'test-csrf-token')
      .send({ credential, nonce })
      .expect(200)

    await t.http().get('/api/v1/me').set('Cookie', `snowball_session=${first}`).expect(401)
  })
})

describe('개발 로그인', () => {
  it('꺼져 있으면 경로가 없다 (404)', async () => {
    const res = await t
      .withCsrf(t.http().post('/api/v1/auth/dev'))
      .send({ key: 'demo' })
      .expect(404)

    expect(codeOf(res.body)).toBe('RESOURCE_NOT_FOUND')
  })
})
