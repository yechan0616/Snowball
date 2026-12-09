import { Inject, Injectable } from '@nestjs/common'
import type { Response } from 'express'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { setSessionCookie } from 'global/security/cookies'
import type { AppRequest } from 'global/security/request'

import { SessionService } from './session.service'
import type { SignInResult } from './sign-in.service'

@Injectable()
export class SessionResponder {
  constructor(
    private readonly sessions: SessionService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  async respond(result: SignInResult, request: AppRequest, response: Response) {
    // A fresh session per sign-in prevents session fixation
    if (request.user) await this.sessions.revoke(request.user.sessionId)
    setSessionCookie(response, result.token, result.expiresAt, {
      secure: this.config.session.cookieSecure,
    })
    return result.session
  }
}
