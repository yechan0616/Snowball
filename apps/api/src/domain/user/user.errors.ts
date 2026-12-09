import type { DomainError } from 'global/error/business-exception'

export const UserError = {
  USER_NOT_FOUND: { code: 'RESOURCE_NOT_FOUND', detail: 'User was not found.' },
} as const satisfies Record<string, DomainError>
