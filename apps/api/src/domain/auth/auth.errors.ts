import type { DomainError } from 'global/error/business-exception'

export const AuthError = {
  INVALID_CREDENTIALS: {
    code: 'AUTH_INVALID_CREDENTIALS',
    detail: 'Email or password is incorrect.',
  },
  EMAIL_TAKEN: { code: 'AUTH_EMAIL_TAKEN', detail: 'Email is already registered.' },
  CURRENT_PASSWORD_INCORRECT: {
    code: 'AUTH_CURRENT_PASSWORD_INCORRECT',
    detail: 'Current password is incorrect.',
  },
} as const satisfies Record<string, DomainError>
