import type { QueryClient } from '@tanstack/react-query'

import type { Me } from '@snowball/contracts'

import { authKeys } from './keys'

export function applySession(queryClient: QueryClient, user: Me | null) {
  // Keep the profile query itself so mounted useMe observers see the new value
  queryClient.removeQueries({
    queryKey: authKeys.all(),
    predicate: (query) => query.queryKey[1] !== authKeys.me()[1],
  })
  queryClient.setQueryData(authKeys.me(), user)
}
