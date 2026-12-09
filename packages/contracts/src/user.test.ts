import { describe, expect, it } from 'vitest'

import { devSignInSchema } from './auth.js'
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

describe('devSignInSchema', () => {
  it('소문자·숫자·하이픈 1~40자만 받는다', () => {
    expect(devSignInSchema.safeParse({ key: 'demo-1' }).success).toBe(true)
    expect(devSignInSchema.safeParse({ key: 'Demo' }).success).toBe(false)
    expect(devSignInSchema.safeParse({ key: '' }).success).toBe(false)
  })
})
