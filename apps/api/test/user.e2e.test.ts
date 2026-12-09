import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { meSchema, problemDetailsSchema } from '@snowball/contracts'

import { userSession } from 'domain/auth/auth.schema'
import { appUser } from 'domain/user/user.schema'
import { DB, type Database } from 'global/db/db.module'

import { setCookies } from './support/cookies'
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

describe('내 정보', () => {
  it('이름을 바꾼다 (앞뒤 공백·제어 문자 제거)', async () => {
    const user = await t.asUser()

    const res = await user.write('patch', '/api/v1/me').send({ name: '  새 이름\n ' }).expect(200)

    expect(meSchema.parse(res.body).name).toBe('새 이름')
  })

  it('빈 이름이나 20자를 넘는 이름은 400이다', async () => {
    const user = await t.asUser()

    await user.write('patch', '/api/v1/me').send({ name: ' ' }).expect(400)
    const res = await user
      .write('patch', '/api/v1/me')
      .send({ name: 'a'.repeat(21) })
      .expect(400)
    expect(problemDetailsSchema.parse(res.body).code).toBe('INVALID_INPUT')
  })

  it('세션 없이 부르면 401이다', async () => {
    await t.http().get('/api/v1/me').expect(401)
  })
})

describe('탈퇴', () => {
  it('사용자와 세션이 모두 지워지고 다른 사용자는 그대로다', async () => {
    const leaving = await t.asUser()
    const staying = await t.asUser()

    const res = await leaving.write('delete', '/api/v1/me').expect(204)

    expect(setCookies(res).join()).toMatch(/snowball_session=;/)
    expect(await db.select().from(appUser).where(eq(appUser.id, leaving.userId))).toEqual([])
    expect(
      await db.select().from(userSession).where(eq(userSession.userId, leaving.userId)),
    ).toEqual([])
    await staying.get('/api/v1/me').expect(200)
  })
})
