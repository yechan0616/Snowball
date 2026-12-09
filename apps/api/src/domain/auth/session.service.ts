import { Injectable } from '@nestjs/common'

import type { Executor } from 'global/db/db.module'
import type { AuthenticatedUser, SessionAuthenticator } from 'global/security/session-authenticator'
import { Clock } from 'global/time/clock'

import { AuthRepository } from './auth.repository'
import { SESSION_TOKEN_PREFIX, hashToken, newSessionToken } from './token'

const DAY_MS = 24 * 60 * 60 * 1000
export const SESSION_IDLE_MS = 30 * DAY_MS
export const SESSION_ABSOLUTE_MS = 180 * DAY_MS
const TOUCH_INTERVAL_MS = 5 * 60 * 1000

@Injectable()
export class SessionService implements SessionAuthenticator {
  constructor(
    private readonly repository: AuthRepository,
    private readonly clock: Clock,
  ) {}

  async create(userId: string, tx: Executor) {
    const now = this.clock.now()
    const token = newSessionToken()
    const expiresAt = new Date(now.getTime() + SESSION_ABSOLUTE_MS)
    await this.repository.createSession(
      { userId, tokenHash: hashToken(token), lastUsedAt: now, expiresAt },
      tx,
    )
    return { token, expiresAt }
  }

  async authenticate(token: string): Promise<AuthenticatedUser | null> {
    if (!token.startsWith(SESSION_TOKEN_PREFIX)) return null
    const session = await this.repository.findSessionByHash(hashToken(token))
    if (!session) return null

    const now = this.clock.now().getTime()
    const isExpired = session.expiresAt.getTime() <= now
    const isIdle = session.lastUsedAt.getTime() + SESSION_IDLE_MS <= now
    if (isExpired || isIdle) return null

    if (now - session.lastUsedAt.getTime() >= TOUCH_INTERVAL_MS) {
      await this.repository.touchSession(session.id, new Date(now))
    }
    return { userId: session.userId, sessionId: session.id }
  }

  async revoke(sessionId: string) {
    await this.repository.deleteSession(sessionId)
  }

  async revokeOthers(userId: string, keepSessionId: string, tx?: Executor) {
    await this.repository.deleteOtherSessions(userId, keepSessionId, tx)
  }

  async deleteExpired() {
    const now = this.clock.now()
    return this.repository.deleteExpired(now, new Date(now.getTime() - SESSION_IDLE_MS))
  }
}
