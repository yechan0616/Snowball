'use client'

import styled from '@emotion/styled'

export const Stack = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[12],
}))
