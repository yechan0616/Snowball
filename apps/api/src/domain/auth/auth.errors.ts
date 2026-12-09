import type { DomainError } from 'global/error/business-exception'

export const AuthError = {
  GOOGLE_TOKEN_INVALID: {
    code: 'AUTH_GOOGLE_TOKEN_INVALID',
    detail: 'Google ID token is invalid.',
  },
  GOOGLE_UNAVAILABLE: {
    code: 'AUTH_GOOGLE_UNAVAILABLE',
    detail: 'Google sign-in is unavailable.',
  },
  NONCE_INVALID: {
    code: 'AUTH_NONCE_INVALID',
    detail: 'Sign-in nonce is missing, expired, or already used.',
  },
} as const satisfies Record<string, DomainError>
