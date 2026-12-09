import type { Response } from 'express'

import { CSRF_COOKIE } from './csrf'
import { SESSION_COOKIE } from './session-authenticator'

type CookieOptions = { secure: boolean }

const base = ({ secure }: CookieOptions) => ({ sameSite: 'lax' as const, path: '/', secure })

export function setSessionCookie(
  response: Response,
  token: string,
  expiresAt: Date,
  options: CookieOptions,
) {
  response.cookie(SESSION_COOKIE, token, { ...base(options), httpOnly: true, expires: expiresAt })
}

export function clearSessionCookie(response: Response, options: CookieOptions) {
  response.clearCookie(SESSION_COOKIE, { ...base(options), httpOnly: true })
}

export function setCsrfCookie(response: Response, token: string, options: CookieOptions) {
  response.cookie(CSRF_COOKIE, token, { ...base(options), httpOnly: false })
}
