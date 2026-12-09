const UNIQUE_VIOLATION = '23505'

const codeOf = (error: unknown): unknown =>
  typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined

// Drizzle wraps pg errors, so check both the error and its cause
export const isUniqueViolation = (error: unknown) =>
  codeOf(error) === UNIQUE_VIOLATION ||
  (error instanceof Error && codeOf(error.cause) === UNIQUE_VIOLATION)
