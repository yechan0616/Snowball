'use client'

import { messages } from 'shared/lib/messages'

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang='ko'>
      <body>
        <p>{messages.error}</p>
        <button type='button' onClick={reset}>
          {messages.retry}
        </button>
      </body>
    </html>
  )
}
