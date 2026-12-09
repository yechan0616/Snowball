import { describe, expect, it } from 'vitest'

import { loadConfig } from './app-config'

const base = {
  DATABASE_URL: 'postgres://snowball:snowball@localhost:5434/snowball',
}

const production = {
  ...base,
  NODE_ENV: 'production',
  SESSION_COOKIE_SECURE: 'true',
  QUOTE_SOURCE: 'kis',
  INSTRUMENT_SOURCE: 'kis',
  FX_SOURCE: 'koreaexim',
  KIS_APP_KEY: 'key',
  KIS_APP_SECRET: 'secret',
  KOREAEXIM_AUTH_KEY: 'auth',
}

describe('loadConfig', () => {
  it('개발 기본값은 가짜 소스와 10초·10분 캐시다', () => {
    const config = loadConfig(base)

    expect(config.sources).toEqual({ quote: 'fake', instrument: 'fake', fx: 'fake' })
    expect(config.cache).toEqual({ quoteTtlMs: 10_000, fxTtlMs: 600_000 })
    expect(config.port).toBe(4000)
  })

  it('빈 비밀값은 없는 것으로 본다', () => {
    expect(loadConfig({ ...base, KIS_APP_KEY: '' }).kis.appKey).toBeUndefined()
  })

  it('운영 설정이 맞으면 통과한다', () => {
    expect(loadConfig(production).isProduction).toBe(true)
  })

  it('운영에서 가짜 소스는 기동 실패다', () => {
    expect(() => loadConfig({ ...production, QUOTE_SOURCE: 'fake' })).toThrow(/QUOTE_SOURCE/)
  })

  it('운영에서는 세션 쿠키 Secure가 필수다', () => {
    expect(() => loadConfig({ ...production, SESSION_COOKIE_SECURE: 'false' })).toThrow(
      /SESSION_COOKIE_SECURE/,
    )
  })

  it('비밀번호 해시 비용은 test에서만 낮춘다', () => {
    expect(loadConfig(base).auth.passwordCost).toBe('default')
    expect(loadConfig({ ...base, NODE_ENV: 'test' }).auth.passwordCost).toBe('test')
  })

  it('KIS 시세는 키가 필요하고, 종목 마스터 파일은 키 없이 받는다', () => {
    expect(() => loadConfig({ ...base, QUOTE_SOURCE: 'kis' })).toThrow(/KIS_APP_KEY/)
    expect(loadConfig({ ...base, INSTRUMENT_SOURCE: 'kis' }).sources.instrument).toBe('kis')
  })

  it('프록시 hop 수를 숫자로 읽는다', () => {
    expect(loadConfig({ ...base, TRUST_PROXY: '2' }).trustProxy).toBe(2)
  })
})
