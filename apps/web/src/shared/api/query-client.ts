import { QueryClient } from '@tanstack/react-query'

import { ApiError } from './api-error'

const MAX_RETRIES = 1

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status < 500) && failureCount < MAX_RETRIES,
      },
      mutations: { retry: false },
    },
  })
}
