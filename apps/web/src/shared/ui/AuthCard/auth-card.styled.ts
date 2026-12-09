'use client'

import styled from '@emotion/styled'

export const Card = styled.section(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[10],
}))

export const Intro = styled.header(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
}))

export const Title = styled.h1(({ theme }) => ({
  fontSize: theme.font.size.md,
  fontWeight: theme.font.weight.medium,
}))

export const Description = styled.p(({ theme }) => ({
  color: theme.color.text.secondary,
}))

export const Error = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.status.danger,
}))

export const Body = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[10],
}))
