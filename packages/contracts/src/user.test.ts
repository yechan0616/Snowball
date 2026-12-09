import { describe, expect, it } from 'vitest'

import { changePasswordSchema, signUpSchema } from './auth.js'
import { updateMeSchema } from './user.js'

describe('updateMeSchema', () => {
  it('이름의 앞뒤 공백과 제어 문자를 지운다', () => {
    expect(updateMeSchema.parse({ name: '  예찬\n ' })).toEqual({ name: '예찬' })
  })

  it('지우고 나서 비었거나 20자를 넘으면 거절한다', () => {
    expect(updateMeSchema.safeParse({ name: ' \t ' }).success).toBe(false)
    expect(updateMeSchema.safeParse({ name: 'a'.repeat(21) }).success).toBe(false)
  })
})

describe('signUpSchema', () => {
  it('이메일을 소문자로 정리하고 이름은 선택이다', () => {
    expect(signUpSchema.parse({ email: ' Me@Example.COM ', password: 'correct horse' })).toEqual({
      email: 'me@example.com',
      password: 'correct horse',
      name: null,
    })
  })

  it('비밀번호는 8~128자, 이메일과 같으면 안 된다', () => {
    expect(signUpSchema.safeParse({ email: 'a@b.co', password: 'short' }).success).toBe(false)
    expect(signUpSchema.safeParse({ email: 'a@b.co', password: 'x'.repeat(129) }).success).toBe(
      false,
    )
    const same = signUpSchema.safeParse({ email: 'abcdefgh@b.co', password: 'ABCDEFGH@b.co' })
    expect(same.error?.issues.map((issue) => issue.message)).toEqual(['same_as_email'])
  })

  it('이메일 형식이 아니면 거절한다', () => {
    expect(signUpSchema.safeParse({ email: 'not-an-email', password: 'long enough' }).success).toBe(
      false,
    )
  })
})

describe('changePasswordSchema', () => {
  it('새 비밀번호가 지금 비밀번호와 같으면 거절한다', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'old password',
      newPassword: 'old password',
    })
    expect(result.error?.issues.map((issue) => issue.message)).toEqual(['same_as_current'])
  })
})
