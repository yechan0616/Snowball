import { STATUS_CODES } from 'node:http'

import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common'
import type { Request, Response } from 'express'

import { ERROR_STATUS, type ProblemDetails } from '@snowball/contracts'

import { Clock } from 'global/time/clock'

import {
  BusinessException,
  InvalidInputException,
  type DomainError,
  type FieldError,
} from './business-exception'
import { CommonError } from './common-errors'

const HTTP_STATUS_ERRORS: Partial<Record<number, DomainError>> = {
  [HttpStatus.BAD_REQUEST]: CommonError.INVALID_INPUT,
  [HttpStatus.UNAUTHORIZED]: CommonError.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: CommonError.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: CommonError.RESOURCE_NOT_FOUND,
  [HttpStatus.METHOD_NOT_ALLOWED]: CommonError.METHOD_NOT_ALLOWED,
  [HttpStatus.PAYLOAD_TOO_LARGE]: CommonError.INVALID_INPUT,
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: CommonError.INVALID_INPUT,
  [HttpStatus.TOO_MANY_REQUESTS]: CommonError.RATE_LIMITED,
}

const retryAfterOf = (response: Response) => {
  const value = Number(response.getHeader('Retry-After'))
  return Number.isInteger(value) && value > 0 ? value : undefined
}

type Resolved = {
  error: DomainError
  errors?: FieldError[]
  retryAfterSeconds?: number
}

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name)

  constructor(private readonly clock: Clock) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp()
    const request = http.getRequest<Request>()
    const response = http.getResponse<Response>()
    const { error, errors, retryAfterSeconds } = this.resolve(exception, response)
    const status = ERROR_STATUS[error.code]

    const body: ProblemDetails = {
      type: 'about:blank',
      title: STATUS_CODES[status] ?? 'Error',
      status,
      detail: error.detail,
      instance: request.path,
      code: error.code,
      timestamp: this.clock.now().toISOString(),
      ...(errors && { errors }),
      ...(retryAfterSeconds !== undefined && { retryAfterSeconds }),
    }

    if (retryAfterSeconds !== undefined) response.setHeader('Retry-After', retryAfterSeconds)
    response.status(status).type('application/problem+json').json(body)
  }

  private resolve(exception: unknown, response: Response): Resolved {
    if (exception instanceof BusinessException) {
      return { error: exception.error, retryAfterSeconds: exception.extra.retryAfterSeconds }
    }
    if (exception instanceof InvalidInputException) {
      return { error: CommonError.INVALID_INPUT, errors: exception.errors }
    }
    if (exception instanceof HttpException) {
      const mapped = HTTP_STATUS_ERRORS[exception.getStatus()]
      if (mapped) return { error: mapped, retryAfterSeconds: retryAfterOf(response) }
    }
    this.logger.error(exception instanceof Error ? exception.stack : String(exception))
    return { error: CommonError.INTERNAL_ERROR }
  }
}
