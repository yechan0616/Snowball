import type { DomainError } from 'global/error/business-exception'

export const HoldingError = {
  NOT_FOUND: { code: 'HOLDING_NOT_FOUND', detail: 'Holding was not found.' },
  DUPLICATE: { code: 'HOLDING_DUPLICATE', detail: 'Holding for this instrument already exists.' },
  LIMIT_REACHED: { code: 'HOLDING_LIMIT_REACHED', detail: 'Holding limit has been reached.' },
} as const satisfies Record<string, DomainError>
