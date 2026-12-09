'use client'

import styled from '@emotion/styled'

export const Card = styled.section(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[5],
  width: '100%',
  maxWidth: theme.size.form,
  margin: `${theme.space[8]}px auto`,
  padding: theme.space[6],
  borderRadius: theme.radius.md,
  border: `1px solid ${theme.color.border.subtle}`,
  background: theme.color.bg.surface,
}))

export const Title = styled.h1(({ theme }) => ({
  fontSize: theme.font.size.lg,
  fontWeight: theme.font.weight.semibold,
}))

export const Description = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))

export const Error = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.status.danger,
}))

export const Body = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[3],
}))
