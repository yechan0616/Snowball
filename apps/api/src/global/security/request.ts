import type { Request } from 'express'

import type { AuthenticatedUser } from './session-authenticator'

export type AppRequest = Request & {
  user?: AuthenticatedUser
}

export const readCookie = (request: Request, name: string) => {
  const cookies: Record<string, unknown> = request.cookies ?? {}
  const value = cookies[name]
  return typeof value === 'string' && value ? value : undefined
}
