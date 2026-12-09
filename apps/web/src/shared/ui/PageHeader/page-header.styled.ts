'use client'

import styled from '@emotion/styled'

export const Header = styled.header(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[3],
}))

export const Title = styled.h1(({ theme }) => ({
  fontSize: theme.font.size.lg,
  fontWeight: theme.font.weight.semibold,
}))
