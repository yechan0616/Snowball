import { createParamDecorator, type ExecutionContext } from '@nestjs/common'

import { BusinessException } from 'global/error/business-exception'
import { CommonError } from 'global/error/common-errors'

import type { AppRequest } from './request'

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const user = context.switchToHttp().getRequest<AppRequest>().user
  if (!user) throw new BusinessException(CommonError.UNAUTHORIZED)
  return user
})
