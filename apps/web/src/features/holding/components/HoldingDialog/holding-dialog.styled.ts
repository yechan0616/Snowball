'use client'

import styled from '@emotion/styled'

export const Fields = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
  marginTop: theme.space[4],
  color: theme.color.text.primary,
}))

export const Error = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.status.danger,
}))

export const Spacer = styled.span({ flex: 1 })
