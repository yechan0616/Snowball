import { useQuery } from '@tanstack/react-query'

import { routes, type Me } from '@snowball/contracts'

import { ApiError, apiFetch } from 'shared/api/client'

import { authKeys } from './keys'

async function fetchMe() {
  try {
    return await apiFetch<Me>(routes.me)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export function useMe() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: fetchMe,
    staleTime: Infinity,
    retry: false,
  })
}
