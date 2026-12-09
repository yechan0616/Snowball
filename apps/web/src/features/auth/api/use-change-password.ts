import { useMutation } from '@tanstack/react-query'

import { routes, type ChangePassword } from '@snowball/contracts'

import { apiFetch } from 'shared/api/client'

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: ChangePassword) =>
      apiFetch<void>(routes.mePassword, { method: 'PATCH', body }),
  })
}
