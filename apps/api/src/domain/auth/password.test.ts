import { describe, expect, it } from 'vitest'

import { PASSWORD_COST, hashPassword, needsRehash, verifyPassword } from './password'

const cost = PASSWORD_COST.test

describe('password', () => {
  it('해시는 매번 다르고 같은 비밀번호로만 확인된다', async () => {
    const first = await hashPassword('correct horse battery', cost)
    const second = await hashPassword('correct horse battery', cost)

    expect(first).not.toBe(second)
    expect(first).toMatch(/^scrypt\$1024\$8\$1\$/)
    expect(await verifyPassword('correct horse battery', first)).toBe(true)
    expect(await verifyPassword('correct horse batterY', first)).toBe(false)
  })

  it('유니코드는 NFKC로 맞춰 비교한다', async () => {
    const stored = await hashPassword('ｐａｓｓｗｏｒｄ１', cost)

    expect(await verifyPassword('password1', stored)).toBe(true)
  })

  it('형식이 틀린 저장값은 실패로 본다', async () => {
    expect(await verifyPassword('x', 'plain-text')).toBe(false)
    expect(await verifyPassword('x', 'scrypt$1$2')).toBe(false)
  })

  it('비용이 바뀌었으면 다시 해시해야 한다', async () => {
    const stored = await hashPassword('correct horse battery', cost)

    expect(needsRehash(stored, cost)).toBe(false)
    expect(needsRehash(stored, PASSWORD_COST.default)).toBe(true)
  })

  it('운영 비용으로도 해시와 확인이 된다 (메모리 한도 안)', async () => {
    const stored = await hashPassword('correct horse battery', PASSWORD_COST.default)

    expect(await verifyPassword('correct horse battery', stored)).toBe(true)
  })
})
