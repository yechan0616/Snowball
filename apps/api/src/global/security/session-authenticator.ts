export const SESSION_COOKIE = 'snowball_session'

export const SESSION_AUTHENTICATOR = Symbol('SESSION_AUTHENTICATOR')

export type AuthenticatedUser = {
  userId: string
  sessionId: string
}

export type SessionAuthenticator = {
  authenticate(token: string): Promise<AuthenticatedUser | null>
}
