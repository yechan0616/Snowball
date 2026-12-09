import type { Metadata } from 'next'

import { messages } from 'shared/lib/messages'
import { StatusMessage } from 'shared/ui/StatusMessage/status-message.index'

export const metadata: Metadata = {
  title: messages.nav.portfolio,
  robots: { index: false },
}

export default function PortfolioPage() {
  return <StatusMessage message={messages.portfolioComing} />
}
