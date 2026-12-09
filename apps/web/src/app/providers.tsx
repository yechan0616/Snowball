'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

import { SessionProvider } from 'features/auth'
import { createQueryClient } from 'shared/api/query-client'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>{children}</SessionProvider>
    </QueryClientProvider>
  )
}
