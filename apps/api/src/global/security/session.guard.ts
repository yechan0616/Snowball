import {
  Inject,
  Injectable,
  Optional,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'

import { BusinessException } from 'global/error/business-exception'
import { CommonError } from 'global/error/common-errors'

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
    throw new BusinessException(CommonError.UNAUTHORIZED)
  }
}
