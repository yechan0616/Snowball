import type { Metadata } from 'next'

import { accountMessages } from 'features/account'

import { AccountScreen } from './account-screen'

export const metadata: Metadata = {
  title: accountMessages.title,
  robots: { index: false },
}

export default function AccountPage() {
  return <AccountScreen />
}
