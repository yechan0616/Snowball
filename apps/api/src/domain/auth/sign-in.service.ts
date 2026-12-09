import { Inject, Injectable } from '@nestjs/common'

import { USER_NAME_MAX, cleanText, type Session } from '@snowball/contracts'

import { toMeResponse, UserService } from 'domain/user/user.service'
import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { DB, type Database } from 'global/db/db.module'
import { BusinessException } from 'global/error/business-exception'

import { AuthError } from './auth.errors'
import {
  GOOGLE_ID_TOKEN_VERIFIER,
  type GoogleIdTokenVerifier,
} from './client/google-id-token-verifier'
import { NonceService } from './nonce.service'
import { SessionService } from './session.service'

type Profile = { sub: string; email: string | null; name: string | null }

const DEV_SUB_PREFIX = 'dev:'

const cleanName = (name: string | null) => {
  const cleaned = name ? cleanText(name).slice(0, USER_NAME_MAX) : ''
  return cleaned || null
}

export type SignInResult = { session: Session; token: string; expiresAt: Date }

@Injectable()
export class SignInService {
  constructor(
    @Inject(DB) private readonly db: Database,
    @Inject(GOOGLE_ID_TOKEN_VERIFIER) private readonly verifier: GoogleIdTokenVerifier,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
    private readonly users: UserService,
    private readonly nonces: NonceService,
    private readonly sessions: SessionService,
  ) {}

  async withGoogle(credential: string, nonce: string) {
    if (!this.config.google.enabled) throw new BusinessException(AuthError.GOOGLE_UNAVAILABLE)

    const identity = await this.verifier.verify(credential)
    if (identity.nonce !== nonce) throw new BusinessException(AuthError.GOOGLE_TOKEN_INVALID)

    const profile = {
      sub: identity.sub,
      email: identity.emailVerified ? identity.email : null,
      name: cleanName(identity.name),
    }
    return this.signIn(profile, nonce)
  }

  async withDevKey(key: string) {
    return this.signIn({ sub: `${DEV_SUB_PREFIX}${key}`, email: null, name: key }, null)
  }

  private async signIn(profile: Profile, nonce: string | null): Promise<SignInResult> {
    return this.db.transaction(async (tx) => {
      if (nonce !== null) await this.nonces.consume(nonce, tx)
      const { user, isNew } = await this.users.findOrCreateByGoogle(profile, tx)
      const { token, expiresAt } = await this.sessions.create(user.id, tx)
      return {
        token,
        expiresAt,
        session: { user: toMeResponse(user), expiresAt: expiresAt.toISOString(), isNewUser: isNew },
      }
    })
  }
}
