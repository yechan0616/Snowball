import type { Metadata } from 'next'

import { authMessages, safeNext } from 'features/auth'

import { AuthScreen } from '../sign-in/auth-screen'

export const metadata: Metadata = {
  title: authMessages.signUp.title,
  robots: { index: false },
}

export default async function SignUpPage({ searchParams }: PageProps<'/sign-up'>) {
  const { next } = await searchParams
  return <AuthScreen mode='signUp' next={safeNext(Array.isArray(next) ? next[0] : next)} />
}
