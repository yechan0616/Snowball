import type { Metadata } from 'next'

import { authMessages, safeNext } from 'features/auth'

import { AuthScreen } from './auth-screen'

export const metadata: Metadata = {
  title: authMessages.signIn.title,
  robots: { index: false },
}

export default async function SignInPage({ searchParams }: PageProps<'/sign-in'>) {
  const { next } = await searchParams
  return <AuthScreen mode='signIn' next={safeNext(Array.isArray(next) ? next[0] : next)} />
}
