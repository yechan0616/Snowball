import Link from 'next/link'

import { messages } from 'shared/lib/messages'
import { StatusMessage } from 'shared/ui/StatusMessage/status-message.index'

export default function NotFound() {
  return (
    <StatusMessage message={messages.notFound}>
      <Link href='/'>{messages.home}</Link>
    </StatusMessage>
  )
}
