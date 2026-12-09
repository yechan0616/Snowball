import type { DomainError } from 'global/error/business-exception'

export const FxError = {
  FX_UNAVAILABLE: { code: 'FX_UNAVAILABLE', detail: 'Exchange rate is temporarily unavailable.' },
  FX_REFRESH_TOO_SOON: {
    code: 'FX_REFRESH_TOO_SOON',
    detail: 'Exchange rate was refreshed recently.',
  },
} as const satisfies Record<string, DomainError>
