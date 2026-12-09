import {
  Inject,
  Injectable,
  Optional,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import type { Response } from 'express'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { BusinessException } from 'global/error/business-exception'
import { CommonError } from 'global/error/common-errors'

import { clearSessionCookie } from './cookies'
import { IS_PUBLIC } from './public.decorator'
import { readCookie, type AppRequest } from './request'
import {
  SESSION_AUTHENTICATOR,
  SESSION_COOKIE,
  type SessionAuthenticator,
} from './session-authenticator'

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
    @Optional()
    @Inject(SESSION_AUTHENTICATOR)
    private readonly authenticator?: SessionAuthenticator,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AppRequest>()
    const token = readCookie(request, SESSION_COOKIE)
    const user = token && this.authenticator ? await this.authenticator.authenticate(token) : null
    if (user) request.user = user

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ])
    if (isPublic || user) return true
    if (token) {
      const response = context.switchToHttp().getResponse<Response>()
      clearSessionCookie(response, { secure: this.config.session.cookieSecure })
    }
    throw new BusinessException(CommonError.UNAUTHORIZED)
  }
}
