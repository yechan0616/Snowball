import type { Metadata } from 'next'

import { holdingMessages } from 'features/holding'

import { PortfolioScreen } from './portfolio-screen'

export const metadata: Metadata = {
  title: holdingMessages.title,
  robots: { index: false },
}

export default function PortfolioPage() {
  return <PortfolioScreen />
}
