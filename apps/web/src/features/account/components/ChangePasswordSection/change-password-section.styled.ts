'use client'

import styled from '@emotion/styled'

export const Form = styled.form(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
}))

export const Title = styled.h2(({ theme }) => ({
  fontSize: theme.font.size.sm,
  fontWeight: theme.font.weight.regular,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const Description = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))

export const Status = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))
