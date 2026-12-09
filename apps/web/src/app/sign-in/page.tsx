import type { Metadata } from 'next'

import { authMessages, safeNext } from 'features/auth'

import { SignInScreen } from './sign-in-screen'

export const metadata: Metadata = {
  title: authMessages.title,
  robots: { index: false },
}

export default async function SignInPage({ searchParams }: PageProps<'/sign-in'>) {
  const { next } = await searchParams
  return <SignInScreen next={safeNext(Array.isArray(next) ? next[0] : next)} />
}
