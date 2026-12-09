'use client'

import styled from '@emotion/styled'

export const Stack = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[5],
  width: '100%',
  maxWidth: theme.size.form + theme.space[12] * 3,
  margin: '0 auto',
}))
