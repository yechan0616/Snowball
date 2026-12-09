import type { ErrorCode } from '@snowball/contracts'

export type DomainError = {
  code: ErrorCode
  detail: string
}

type Extra = {
  retryAfterSeconds?: number
}

export class BusinessException extends Error {
  constructor(
    readonly error: DomainError,
    readonly extra: Extra = {},
  ) {
    super(error.detail)
    this.name = 'BusinessException'
  }
}

export type FieldError = {
  field: string
  reason: string
}

export class InvalidInputException extends Error {
  constructor(readonly errors: FieldError[]) {
    super('Request validation failed.')
    this.name = 'InvalidInputException'
  }
}
