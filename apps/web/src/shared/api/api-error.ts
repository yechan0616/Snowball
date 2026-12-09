import { problemDetailsSchema, type ProblemDetails } from '@snowball/contracts'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly problem: ProblemDetails | null,
  ) {
    super(code)
    this.name = 'ApiError'
  }
}

export async function toApiError(response: Response) {
  const body: unknown = await response.json().catch(() => null)
  const parsed = problemDetailsSchema.safeParse(body)
  if (!parsed.success) return new ApiError(response.status, 'INTERNAL_ERROR', null)
  return new ApiError(response.status, parsed.data.code, parsed.data)
}

export type Query = Record<string, string | number | undefined>

export function withQuery(path: string, query?: Query) {
  if (!query) return path
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value))
  }
  const search = params.toString()
  return search ? `${path}?${search}` : path
}
