import {
  Controller,
  Get,
  Header,
  HttpCode,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common'
import { ThrottlerGuard } from '@nestjs/throttler'
import type { Response } from 'express'

import {
  signInSchema,
  signUpSchema,
  type Session,
  type SignIn,
  type SignUp,
} from '@snowball/contracts'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { ZodBody } from 'global/http/zod.pipe'
import { clearSessionCookie, setCsrfCookie } from 'global/security/cookies'
import { createCsrfToken } from 'global/security/csrf'
import { CurrentUser } from 'global/security/current-user.decorator'
import { Public } from 'global/security/public.decorator'
import type { AppRequest } from 'global/security/request'
import type { AuthenticatedUser } from 'global/security/session-authenticator'

import { SessionResponder } from './session-responder'
import { SessionService } from './session.service'
import { SignInService } from './sign-in.service'

@Controller('auth')
export class AuthController {
  constructor(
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
  @UseGuards(ThrottlerGuard)
  @Post('sign-up')
  @HttpCode(201)
  @Header('Cache-Control', 'no-store')
  async signUp(
    @ZodBody(signUpSchema) body: SignUp,
    @Req() request: AppRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Session> {
    return this.responder.respond(await this.signIn.signUp(body), request, response)
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('sign-in')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async signInWithPassword(
    @ZodBody(signInSchema) body: SignIn,
    @Req() request: AppRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Session> {
    return this.responder.respond(await this.signIn.signIn(body), request, response)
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
