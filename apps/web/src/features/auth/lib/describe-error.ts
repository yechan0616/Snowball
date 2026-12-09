import { ApiError } from 'shared/api/client'
import { problemMessage } from 'shared/lib/messages'

import { toFieldErrors, type FieldErrors } from './form-errors'
import { authMessages } from './messages'

export type AuthFormError = { fields: FieldErrors; form: string | null }

export function describeAuthError(error: unknown): AuthFormError {
  if (!(error instanceof ApiError)) return { fields: {}, form: problemMessage('') }
  if (error.code === 'INVALID_INPUT') {
    return { fields: toFieldErrors(error.problem?.errors ?? []), form: null }
  }
  if (error.code === 'AUTH_EMAIL_TAKEN') {
    return { fields: { email: authMessages.issue.email.taken }, form: null }
  }
  if (error.code === 'AUTH_CURRENT_PASSWORD_INCORRECT') {
    return { fields: { currentPassword: authMessages.issue.currentPassword.incorrect }, form: null }
  }
  return { fields: {}, form: authMessages.problem[error.code] ?? problemMessage(error.code) }
}
