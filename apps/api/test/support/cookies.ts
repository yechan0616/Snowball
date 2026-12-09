import type { Response } from 'supertest'

export function setCookies(res: Response) {
  const header = res.headers['set-cookie']
  if (!header) return []
  return Array.isArray(header) ? header : [header]
}

export function cookieValue(res: Response, name: string) {
  const cookie = setCookies(res).find((value) => value.startsWith(`${name}=`))
  return cookie?.split(';')[0]?.slice(name.length + 1) ?? null
}
