'use client'

import styled from '@emotion/styled'

export const Row = styled.div(({ theme }) => ({
  display: 'flex',
  gap: theme.space[2],
  '& > :first-child': { flex: 1, minWidth: 0 },
  '& > button': { flexShrink: 0 },
}))

export const Actions = styled.span(({ theme }) => ({
  display: 'inline-flex',
  gap: theme.space[2],
}))
