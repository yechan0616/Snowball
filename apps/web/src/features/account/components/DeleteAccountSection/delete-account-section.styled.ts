'use client'

import styled from '@emotion/styled'

export const Section = styled.section(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.space[3],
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

export const Danger = styled.span(({ theme }) => ({
  color: theme.color.status.danger,
}))
