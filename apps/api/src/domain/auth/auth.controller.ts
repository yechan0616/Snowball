import { Controller, Get, Header, HttpCode, Inject, Post, Req, Res } from '@nestjs/common'
import type { Response } from 'express'

import {
  googleSignInSchema,
  type GoogleSignIn,
  type Nonce,
  type Session,
} from '@snowball/contracts'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { ZodBody } from 'global/http/zod.pipe'
import { clearSessionCookie, setCsrfCookie } from 'global/security/cookies'
import { createCsrfToken } from 'global/security/csrf'
import { CurrentUser } from 'global/security/current-user.decorator'
import { Public } from 'global/security/public.decorator'
import type { AppRequest } from 'global/security/request'
import type { AuthenticatedUser } from 'global/security/session-authenticator'

import { NonceService } from './nonce.service'
import { SessionService } from './session.service'
import { SessionResponder } from './session-responder'
import { SignInService } from './sign-in.service'

@Controller('auth')
export class AuthController {
  constructor(
    private readonly nonces: NonceService,
    private readonly signIn: SignInService,
    private readonly sessions: SessionService,
    private readonly responder: SessionResponder,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  private get cookieOptions() {
    return { secure: this.config.session.cookieSecure }
  }

  @Public()
  @Get('csrf')
  @HttpCode(204)
  @Header('Cache-Control', 'no-store')
  csrf(@Res({ passthrough: true }) response: Response) {
    setCsrfCookie(response, createCsrfToken(), this.cookieOptions)
  }

  @Public()
  @Post('google/nonce')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  nonce(): Promise<Nonce> {
    return this.nonces.issue()
  }

  @Public()
  @Post('google')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async google(
    @ZodBody(googleSignInSchema) body: GoogleSignIn,
    @Req() request: AppRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Session> {
    const result = await this.signIn.withGoogle(body.credential, body.nonce)
    return this.responder.respond(result, request, response)
  }

  @Post('sign-out')
  @HttpCode(204)
  async signOut(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.sessions.revoke(user.sessionId)
    clearSessionCookie(response, this.cookieOptions)
  }
}
