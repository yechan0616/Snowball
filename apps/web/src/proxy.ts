import { NextResponse, type NextRequest } from 'next/server'

const SESSION_COOKIE = 'snowball_session'

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next()

  const { pathname, search } = request.nextUrl
  const signIn = new URL('/sign-in', request.url)
  signIn.searchParams.set('next', `${pathname}${search}`)
  return NextResponse.redirect(signIn)
}

export const config = {
  matcher: ['/portfolio/:path*', '/account/:path*'],
}
