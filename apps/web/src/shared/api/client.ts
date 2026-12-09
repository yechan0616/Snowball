import { routes } from '@snowball/contracts'

import { toApiError, withQuery, type Query } from './api-error'

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type Options = {
  method?: Method
  body?: unknown
  query?: Query
  signal?: AbortSignal
}

const CSRF_COOKIE = 'XSRF-TOKEN'
const CSRF_HEADER = 'X-XSRF-TOKEN'
const UNSAFE_METHODS = new Set<Method>(['POST', 'PUT', 'PATCH', 'DELETE'])

const readCookie = (name: string) => {
  if (typeof document === 'undefined') return undefined
  const entry = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`))
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : undefined
}

export async function ensureCsrfToken() {
  await fetch(routes.auth.csrf, { credentials: 'same-origin' })
}

function send(path: string, { method = 'GET', body, query, signal }: Options) {
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  const csrfToken = UNSAFE_METHODS.has(method) ? readCookie(CSRF_COOKIE) : undefined
  if (csrfToken) headers.set(CSRF_HEADER, csrfToken)

  return fetch(withQuery(path, query), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'same-origin',
    signal,
  })
}

export async function apiFetch<T>(path: string, options: Options = {}) {
  let response = await send(path, options)

  if (response.status === 403) {
    const error = await toApiError(response)
    if (error.code !== 'CSRF_TOKEN_INVALID') throw error
    await ensureCsrfToken()
    response = await send(path, options)
  }

  if (!response.ok) throw await toApiError(response)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export { ApiError } from './api-error'
