'use client'

import styled from '@emotion/styled'

export const Form = styled.form(({ theme }) => ({
  display: 'flex',
  gap: theme.space[2],
  '& > :first-child': { flex: 1, minWidth: 0 },
  '& > button': { flexShrink: 0 },
}))
