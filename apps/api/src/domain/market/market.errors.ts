import type { DomainError } from 'global/error/business-exception'

export const MarketError = {
  INSTRUMENT_NOT_FOUND: { code: 'INSTRUMENT_NOT_FOUND', detail: 'Instrument was not found.' },
  QUOTE_UNAVAILABLE: { code: 'QUOTE_UNAVAILABLE', detail: 'Quote is temporarily unavailable.' },
} as const satisfies Record<string, DomainError>
