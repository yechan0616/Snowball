'use client'

import { messages } from 'shared/lib/messages'
import { StatusMessage } from 'shared/ui/StatusMessage/status-message.index'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <StatusMessage message={messages.error}>
      <button type='button' onClick={reset}>
        {messages.retry}
      </button>
    </StatusMessage>
  )
}
