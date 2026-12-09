import { randomUUID } from 'node:crypto'

import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { problemDetailsSchema, sessionSchema } from '@snowball/contracts'

import { appUser } from 'domain/user/user.schema'
import { DB, type Database } from 'global/db/db.module'

import { cookieValue, setCookies } from './support/cookies'
import { createTestApp, type TestApp } from './test-app'

let t: TestApp
let db: Database

beforeAll(async () => {
  t = await createTestApp()
  db = t.app.get(DB)
})

afterAll(async () => {
  await t.app.close()
})

const DAY = 24 * 60 * 60 * 1000
const PASSWORD = 'correct horse battery'

const codeOf = (body: unknown) => problemDetailsSchema.parse(body).code
const newEmail = () => `${randomUUID()}@Example.com`

const signUp = (body: Record<string, unknown>) =>
  t.withCsrf(t.http().post('/api/v1/auth/sign-up')).send(body)

const signIn = (email: string, password: string, cookies: string[] = []) =>
  t.withCsrf(t.http().post('/api/v1/auth/sign-in'), cookies).send({ email, password })

describe('CSRF 쿠키', () => {
  it('GET /auth/csrf가 JS에서 읽을 수 있는 XSRF-TOKEN 쿠키를 준다', async () => {
    const res = await t.http().get('/api/v1/auth/csrf').expect(204)

    const cookie = setCookies(res).find((value) => value.startsWith('XSRF-TOKEN='))
    expect(cookie).toMatch(/SameSite=Lax/)
    expect(cookie).not.toMatch(/HttpOnly/)
  })
})

describe('회원가입', () => {
  it('이메일(소문자로 정리)·비밀번호로 가입하면 201과 HttpOnly 세션 쿠키를 준다', async () => {
    const email = newEmail()

    const res = await signUp({
      email: ` ${email} `,
      password: PASSWORD,
      name: ' 예찬\u0007 ',
    }).expect(201)

    const session = sessionSchema.parse(res.body)
    expect(session.user).toMatchObject({ email: email.toLowerCase(), name: '예찬' })
    expect(session.expiresAt).toBe(new Date(t.clock.now().getTime() + 180 * DAY).toISOString())
    const cookie = setCookies(res).find((value) => value.startsWith('snowball_session='))
    expect(cookie).toMatch(/HttpOnly/)
    expect(cookie).toMatch(/SameSite=Lax/)
    expect(res.headers['cache-control']).toBe('no-store')
    const token = cookieValue(res, 'snowball_session') ?? ''
    await t.http().get('/api/v1/me').set('Cookie', `snowball_session=${token}`).expect(200)
  })

  it('비밀번호는 평문이 아니라 scrypt 해시로 저장한다', async () => {
    const email = newEmail()
    await signUp({ email, password: PASSWORD }).expect(201)

    const [row] = await db.select().from(appUser).where(eq(appUser.email, email.toLowerCase()))

    expect(row?.passwordHash).toMatch(/^scrypt\$/)
    expect(row?.passwordHash).not.toContain(PASSWORD)
  })

  it('이미 가입한 이메일은 대소문자가 달라도 409 AUTH_EMAIL_TAKEN이다', async () => {
    const email = newEmail()
    await signUp({ email, password: PASSWORD }).expect(201)

    const res = await signUp({ email: email.toUpperCase(), password: PASSWORD }).expect(409)

    expect(codeOf(res.body)).toBe('AUTH_EMAIL_TAKEN')
  })

  it('동시에 같은 이메일로 가입해도 계정은 하나다', async () => {
    const email = newEmail()

    const results = await Promise.all([
      signUp({ email, password: PASSWORD }),
      signUp({ email, password: PASSWORD }),
    ])

    expect(results.map((res) => res.status).sort()).toEqual([201, 409])
  })

  it('짧은 비밀번호·이메일과 같은 비밀번호·잘못된 이메일은 400이다', async () => {
    expect(
      problemDetailsSchema.parse(
        (await signUp({ email: newEmail(), password: 'short' }).expect(400)).body,
      ).errors,
    ).toEqual([{ field: 'password', reason: 'too_small' }])
    const email = `${randomUUID()}@e.co`
    const same = await signUp({ email, password: email.toUpperCase() }).expect(400)
    expect(problemDetailsSchema.parse(same.body).errors).toEqual([
      { field: 'password', reason: 'same_as_email' },
    ])
    await signUp({ email: 'nope', password: PASSWORD }).expect(400)
  })

  it('CSRF 토큰 없이는 403이다', async () => {
    const res = await t
      .http()
      .post('/api/v1/auth/sign-up')
      .send({ email: newEmail(), password: PASSWORD })
      .expect(403)

    expect(codeOf(res.body)).toBe('CSRF_TOKEN_INVALID')
  })
})

describe('로그인', () => {
  it('맞는 이메일·비밀번호면 세션 쿠키를 준다', async () => {
    const user = await t.asUser()

    const res = await signIn(user.email.toUpperCase(), user.password).expect(200)

    expect(sessionSchema.parse(res.body).user.id).toBe(user.userId)
    expect(cookieValue(res, 'snowball_session')).toMatch(/^sb_/)
  })

  it('비밀번호가 틀리거나 없는 이메일이면 같은 401 AUTH_INVALID_CREDENTIALS다', async () => {
    const user = await t.asUser()

    const wrong = await signIn(user.email, 'wrong password').expect(401)
    const unknown = await signIn(newEmail(), user.password).expect(401)

    expect(codeOf(wrong.body)).toBe('AUTH_INVALID_CREDENTIALS')
    expect(unknown.body.detail).toBe(wrong.body.detail)
    expect(setCookies(wrong).join()).not.toMatch(/snowball_session=sb_/)
  })

  it('다시 로그인하면 이전 세션은 지워진다', async () => {
    const user = await t.asUser()

    await signIn(user.email, user.password, [`snowball_session=${user.token}`]).expect(200)

    await user.get('/api/v1/me').expect(401)
  })
})

describe('비밀번호 변경', () => {
  it('지금 비밀번호가 맞으면 바꾸고, 다른 세션은 끊고 이 세션은 남긴다', async () => {
    const user = await t.asUser()
    const other = await signIn(user.email, user.password).expect(200)
    const otherToken = cookieValue(other, 'snowball_session')

    await user
      .write('patch', '/api/v1/me/password')
      .send({ currentPassword: user.password, newPassword: 'new horse battery' })
      .expect(204)

    await user.get('/api/v1/me').expect(200)
    await t.http().get('/api/v1/me').set('Cookie', `snowball_session=${otherToken}`).expect(401)
    await signIn(user.email, user.password).expect(401)
    await signIn(user.email, 'new horse battery').expect(200)
  })

  it('지금 비밀번호가 틀리면 400 AUTH_CURRENT_PASSWORD_INCORRECT이고 세션은 그대로다', async () => {
    const user = await t.asUser()

    const res = await user
      .write('patch', '/api/v1/me/password')
      .send({ currentPassword: 'wrong password', newPassword: 'new horse battery' })
      .expect(400)

    expect(codeOf(res.body)).toBe('AUTH_CURRENT_PASSWORD_INCORRECT')
    await user.get('/api/v1/me').expect(200)
  })

  it('로그인하지 않으면 401이다', async () => {
    await t
      .withCsrf(t.http().patch('/api/v1/me/password'))
      .send({ currentPassword: 'a', newPassword: 'new horse battery' })
      .expect(401)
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
})
