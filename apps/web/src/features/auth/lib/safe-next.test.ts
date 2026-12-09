import { describe, expect, it } from 'vitest'

import { safeNext, signInPath } from './safe-next'

describe('safeNext', () => {
  it('앱 안의 경로는 그대로 쓴다', () => {
    expect(safeNext('/account')).toBe('/account')
    expect(safeNext('/?m=us&s=AAPL&add=1')).toBe('/?m=us&s=AAPL&add=1')
  })

  it('다른 사이트로 갈 수 있는 값은 기본 경로로 바꾼다', () => {
    for (const next of [
      'https://evil.com',
      '//evil.com',
      '/\\evil.com',
      'javascript:alert(1)',
      '',
    ]) {
      expect(safeNext(next)).toBe('/portfolio')
    }
    expect(safeNext(null)).toBe('/portfolio')
  })

  it('로그인 화면으로 다시 돌아가지 않는다', () => {
    expect(safeNext('/sign-in?next=/x')).toBe('/portfolio')
    expect(safeNext('/sign-up')).toBe('/portfolio')
  })

  it('로그인 경로는 next를 인코딩한다', () => {
    expect(signInPath('/?m=us&add=1')).toBe('/sign-in?next=%2F%3Fm%3Dus%26add%3D1')
  })
})
