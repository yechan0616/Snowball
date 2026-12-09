import 'server-only'

import { serverEnv } from 'shared/lib/server-env'

import { toApiError, withQuery, type Query } from './api-error'

export async function serverFetch<T>(path: string, query?: Query) {
  const response = await fetch(`${serverEnv.apiInternalUrl}${withQuery(path, query)}`, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })
  if (!response.ok) throw await toApiError(response)
  return (await response.json()) as T
}
