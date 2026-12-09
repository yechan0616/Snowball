import { randomBytes, timingSafeEqual } from 'node:crypto'

export const CSRF_COOKIE = 'XSRF-TOKEN'
export const CSRF_HEADER = 'x-xsrf-token'

const TOKEN_BYTES = 32

export const createCsrfToken = () => randomBytes(TOKEN_BYTES).toString('base64url')

export const isSameToken = (a: string, b: string) => {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}
