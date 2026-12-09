import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common'

import { BusinessException } from 'global/error/business-exception'
import { CommonError } from 'global/error/common-errors'

import { CSRF_COOKIE, CSRF_HEADER, isSameToken } from './csrf'
import { readCookie, type AppRequest } from './request'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

@Injectable()
export class CsrfGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AppRequest>()
    if (SAFE_METHODS.has(request.method)) return true

    if (request.get('sec-fetch-site') === 'cross-site') {
      throw new BusinessException(CommonError.FORBIDDEN)
    }

    const cookie = readCookie(request, CSRF_COOKIE)
    const header = request.get(CSRF_HEADER)
    if (cookie && header && isSameToken(cookie, header)) return true
    throw new BusinessException(CommonError.CSRF_TOKEN_INVALID)
  }
}
