'use client'

import styled from '@emotion/styled'

export const Form = styled.form(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
  paddingTop: theme.space[6],
  borderTop: `1px solid ${theme.color.border.subtle}`,
}))

export const Title = styled.h2(({ theme }) => ({
  fontSize: theme.font.size.md,
  fontWeight: theme.font.weight.semibold,
}))

export const Description = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))

export const Status = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))
