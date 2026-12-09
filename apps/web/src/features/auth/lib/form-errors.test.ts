import { describe, expect, it } from 'vitest'

import { signUpSchema } from '@snowball/contracts'

import { toFieldErrors, zodIssuesToFieldIssues } from './form-errors'

describe('toFieldErrors', () => {
  it('서버 errors[]를 칸별 문구로 바꾼다', () => {
    expect(
      toFieldErrors([
        { field: 'password', reason: 'too_small' },
        { field: 'email', reason: 'invalid_format' },
      ]),
    ).toEqual({ password: '비밀번호는 8자 이상이에요.', email: '이메일 형식이 맞지 않아요.' })
  })

  it('칸마다 첫 오류만 쓰고 모르는 칸은 버린다', () => {
    expect(
      toFieldErrors([
        { field: 'password', reason: 'same_as_email' },
        { field: 'password', reason: 'too_small' },
        { field: 'unknown', reason: 'x' },
      ]),
    ).toEqual({ password: '이메일과 다른 비밀번호를 써 주세요.' })
  })

  it('화면에서 contracts 스키마로 미리 검사한 결과도 같은 문구가 된다', () => {
    const result = signUpSchema.safeParse({ email: 'abcdefgh@b.co', password: 'ABCDEFGH@b.co' })

    expect(toFieldErrors(zodIssuesToFieldIssues(result.error?.issues ?? []))).toEqual({
      password: '이메일과 다른 비밀번호를 써 주세요.',
    })
  })
})
