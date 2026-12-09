import { Inject, Injectable } from '@nestjs/common'

import type { ChangePassword, Session, SignIn, SignUp } from '@snowball/contracts'

import { UserService, toMeResponse } from 'domain/user/user.service'
import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { DB, type Database } from 'global/db/db.module'
import { BusinessException } from 'global/error/business-exception'

import { AuthError } from './auth.errors'
import { PASSWORD_COST, hashPassword, needsRehash, verifyPassword } from './password'
import { SessionService } from './session.service'

export type SignInResult = { session: Session; token: string; expiresAt: Date }

const DUMMY_PASSWORD = 'snowball-dummy-password'

@Injectable()
export class SignInService {
  private readonly cost: (typeof PASSWORD_COST)[keyof typeof PASSWORD_COST]
  private dummyHash: Promise<string> | null = null

  constructor(
    @Inject(DB) private readonly db: Database,
    @Inject(APP_CONFIG) config: AppConfig,
    private readonly users: UserService,
    private readonly sessions: SessionService,
  ) {
    this.cost = PASSWORD_COST[config.auth.passwordCost]
  }

  async signUp({ email, password, name }: SignUp): Promise<SignInResult> {
    const passwordHash = await hashPassword(password, this.cost)
    return this.db.transaction(async (tx) => {
      const user = await this.users.create({ email, passwordHash, name }, tx)
      if (!user) throw new BusinessException(AuthError.EMAIL_TAKEN)
      const { token, expiresAt } = await this.sessions.create(user.id, tx)
      return {
        token,
        expiresAt,
        session: { user: toMeResponse(user), expiresAt: expiresAt.toISOString() },
      }
    })
  }

  async signIn({ email, password }: SignIn): Promise<SignInResult> {
    const user = await this.users.findByEmail(email)
    // Hash even for unknown emails so response time does not reveal which emails exist
    const isValid = await verifyPassword(password, user?.passwordHash ?? (await this.dummy()))
    if (!user || !isValid) throw new BusinessException(AuthError.INVALID_CREDENTIALS)

    if (needsRehash(user.passwordHash, this.cost)) {
      await this.users.updatePasswordHash(user.id, await hashPassword(password, this.cost))
    }
    return this.db.transaction(async (tx) => {
      const { token, expiresAt } = await this.sessions.create(user.id, tx)
      return {
        token,
        expiresAt,
        session: { user: toMeResponse(user), expiresAt: expiresAt.toISOString() },
      }
    })
  }

  async changePassword(userId: string, sessionId: string, body: ChangePassword) {
    const user = await this.users.findById(userId)
    if (!user || !(await verifyPassword(body.currentPassword, user.passwordHash))) {
      throw new BusinessException(AuthError.CURRENT_PASSWORD_INCORRECT)
    }
    const passwordHash = await hashPassword(body.newPassword, this.cost)
    await this.db.transaction(async (tx) => {
      await this.users.updatePasswordHash(userId, passwordHash, tx)
      await this.sessions.revokeOthers(userId, sessionId, tx)
    })
  }

  private dummy() {
    this.dummyHash ??= hashPassword(DUMMY_PASSWORD, this.cost)
    return this.dummyHash
  }
}
