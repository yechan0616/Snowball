import { holdingMessages } from './messages'

export type HoldingFieldErrors = Partial<Record<'avgPrice' | 'quantity' | 'memo', string>>

const DECIMAL_REASONS = holdingMessages.issue as Record<string, string>

export function toHoldingFieldErrors(issues: { field: string; reason: string }[]) {
  const errors: HoldingFieldErrors = {}
  for (const { field, reason } of issues) {
    if (field === 'memo') errors.memo ??= holdingMessages.issue.memo
    if (field === 'avgPrice' || field === 'quantity') {
      errors[field] ??= DECIMAL_REASONS[reason] ?? holdingMessages.issue.invalid_decimal
    }
  }
  return errors
}
