import type { DomainError } from './business-exception'

export const CommonError = {
  INVALID_INPUT: { code: 'INVALID_INPUT', detail: 'Request validation failed.' },
  UNAUTHORIZED: { code: 'UNAUTHORIZED', detail: 'Authentication is required.' },
  FORBIDDEN: { code: 'FORBIDDEN', detail: 'This request is not allowed.' },
  CSRF_TOKEN_INVALID: { code: 'CSRF_TOKEN_INVALID', detail: 'CSRF token is missing or invalid.' },
  RESOURCE_NOT_FOUND: { code: 'RESOURCE_NOT_FOUND', detail: 'Resource was not found.' },
  METHOD_NOT_ALLOWED: { code: 'METHOD_NOT_ALLOWED', detail: 'Method is not allowed.' },
  CONFLICT: { code: 'CONFLICT', detail: 'Request conflicts with the current state.' },
  RATE_LIMITED: { code: 'RATE_LIMITED', detail: 'Too many requests.' },
  INTERNAL_ERROR: { code: 'INTERNAL_ERROR', detail: 'Unexpected server error.' },
} as const satisfies Record<string, DomainError>
