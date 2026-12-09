export const DEFAULT_AFTER_SIGN_IN = '/portfolio'

export function safeNext(next: string | null | undefined) {
  if (!next || !next.startsWith('/')) return DEFAULT_AFTER_SIGN_IN
  if (next.startsWith('//') || next.startsWith('/\\')) return DEFAULT_AFTER_SIGN_IN
  if (next.startsWith('/sign-in') || next.startsWith('/sign-up')) return DEFAULT_AFTER_SIGN_IN
  return next
}

export const signInPath = (next: string) => `/sign-in?next=${encodeURIComponent(next)}`
