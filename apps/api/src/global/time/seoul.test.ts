import { describe, expect, it } from 'vitest'

import { toSeoulDate } from './seoul'

describe('toSeoulDate', () => {
  it('UTC 15시는 서울 기준 다음 날이다', () => {
    expect(toSeoulDate(new Date('2026-12-09T14:59:59Z'))).toBe('2026-12-09')
    expect(toSeoulDate(new Date('2026-12-09T15:00:00Z'))).toBe('2026-12-10')
  })
})
