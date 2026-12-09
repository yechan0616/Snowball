'use client'

import styled from '@emotion/styled'

export const Header = styled.header(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
}))

export const TitleRow = styled.div(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: `${theme.space[1]}px ${theme.space[6]}px`,
}))

export const Title = styled.h1(({ theme }) => ({
  fontSize: theme.font.size.md,
  fontWeight: theme.font.weight.medium,
}))

export const Description = styled.p(({ theme }) => ({
  color: theme.color.text.secondary,
}))
