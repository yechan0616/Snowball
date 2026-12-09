import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { healthSchema, problemDetailsSchema } from '@snowball/contracts'

import { CSRF_TOKEN, createTestApp, type TestApp } from './test-app'

let t: TestApp

beforeAll(async () => {
  t = await createTestApp()
})

afterAll(async () => {
  await t.app.close()
})

const expectProblem = (body: unknown, code: string) => {
  const problem = problemDetailsSchema.parse(body)
  expect(problem.code).toBe(code)
  return problem
}

describe('헬스체크', () => {
  it('DB에 닿으면 200 ok를 준다', async () => {
    const res = await t.http().get('/api/health').expect(200)

    expect(healthSchema.parse(res.body)).toEqual({ status: 'ok' })
  })

  it('x-powered-by 헤더가 없다', async () => {
    const res = await t.http().get('/api/health')

    expect(res.headers['x-powered-by']).toBeUndefined()
  })
})

describe('에러 응답', () => {
  it('없는 경로는 Problem Details 404다', async () => {
    const res = await t.http().get('/api/v1/nothing').expect(404)

    expect(res.headers['content-type']).toContain('application/problem+json')
    const problem = expectProblem(res.body, 'RESOURCE_NOT_FOUND')
    expect(problem.instance).toBe('/api/v1/nothing')
    expect(problem.timestamp).toBe('2026-12-09T01:00:00.000Z')
  })

  it('처리하지 못한 예외는 내부 메시지 없이 500이다', async () => {
    const res = await t.http().get('/api/v1/probe/crash').expect(500)

    expectProblem(res.body, 'INTERNAL_ERROR')
    expect(JSON.stringify(res.body)).not.toContain('password')
  })

  it('검증 실패는 400 INVALID_INPUT과 필드별 이유를 준다', async () => {
    const res = await t
      .withCsrf(t.http().post('/api/v1/probe'))
      .send({ price: 12.5, memo: 'too long' })
      .expect(400)

    const problem = expectProblem(res.body, 'INVALID_INPUT')
    expect(problem.errors).toEqual([
      { field: 'price', reason: 'invalid_type' },
      { field: 'memo', reason: 'too_big' },
    ])
  })

  it('잘못된 JSON 본문은 400 INVALID_INPUT이다', async () => {
    const res = await t
      .withCsrf(t.http().post('/api/v1/probe'))
      .set('Content-Type', 'application/json')
      .send('{bad')
      .expect(400)

    expectProblem(res.body, 'INVALID_INPUT')
  })
})

describe('보안', () => {
  it('세션 없이 보호 경로를 부르면 401이다', async () => {
    const res = await t.http().get('/api/v1/probe/private').expect(401)

    expectProblem(res.body, 'UNAUTHORIZED')
  })

  it('CSRF 헤더 없는 쓰기 요청은 공개 경로라도 403이다', async () => {
    const res = await t
      .http()
      .post('/api/v1/probe')
      .set('Cookie', `XSRF-TOKEN=${CSRF_TOKEN}`)
      .send({ price: '1', memo: 'a' })
      .expect(403)

    expectProblem(res.body, 'CSRF_TOKEN_INVALID')
  })

  it('CSRF 헤더가 쿠키와 다르면 403이다', async () => {
    const res = await t
      .http()
      .post('/api/v1/probe')
      .set('Cookie', `XSRF-TOKEN=${CSRF_TOKEN}`)
      .set('X-XSRF-TOKEN', 'other-token-value')
      .send({ price: '1', memo: 'a' })
      .expect(403)

    expectProblem(res.body, 'CSRF_TOKEN_INVALID')
  })

  it('다른 사이트에서 온 쓰기 요청은 토큰이 맞아도 403이다', async () => {
    const res = await t
      .withCsrf(t.http().post('/api/v1/probe'))
      .set('Sec-Fetch-Site', 'cross-site')
      .send({ price: '1', memo: 'a' })
      .expect(403)

    expectProblem(res.body, 'FORBIDDEN')
  })

  it('CSRF 토큰이 맞으면 통과하고 검증된 값을 받는다', async () => {
    const res = await t
      .withCsrf(t.http().post('/api/v1/probe'))
      .send({ price: '12.50', memo: 'hi', extra: 'ignored' })
      .expect(201)

    expect(res.body).toEqual({ price: '12.50', memo: 'hi' })
  })
})
