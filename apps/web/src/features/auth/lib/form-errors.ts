export { zodIssuesToFieldIssues } from 'shared/lib/zod-issues'

import { authMessages } from './messages'

type Issue = { field: string; reason: string }

type FieldName = keyof typeof authMessages.issue

const FALLBACK: Record<FieldName, string> = {
  email: authMessages.issue.email.invalid,
  password: authMessages.issue.password.required,
  newPassword: authMessages.issue.newPassword.too_small,
  currentPassword: authMessages.issue.currentPassword.required,
  name: authMessages.issue.name.too_big,
}

const isFieldName = (field: string): field is FieldName => field in FALLBACK

export type FieldErrors = Partial<Record<FieldName, string>>

export function toFieldErrors(issues: Issue[]): FieldErrors {
  const errors: FieldErrors = {}
  for (const { field, reason } of issues) {
    const name = field.split('.')[0] ?? ''
    if (!isFieldName(name) || errors[name]) continue
    const messages: Record<string, string> = authMessages.issue[name]
    errors[name] = messages[reason] ?? FALLBACK[name]
  }
  return errors
}
