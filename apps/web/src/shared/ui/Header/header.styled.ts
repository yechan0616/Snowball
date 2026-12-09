'use client'

import styled from '@emotion/styled'
import Link from 'next/link'

export const Wrapper = styled.header(({ theme }) => ({
  width: '100%',
  maxWidth: theme.size.content + theme.space[6] * 2,
  margin: '0 auto',
  padding: `${theme.space[8]}px ${theme.space[5]}px 0`,
  [theme.mq.md]: {
    padding: `${theme.space[12]}px ${theme.space[6]}px 0`,
  },
}))

export const Inner = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[4],
}))

export const Brand = styled(Link)(({ theme }) => ({
  fontSize: theme.font.size.md,
  fontWeight: theme.font.weight.medium,
  color: theme.color.text.primary,
}))

export const Nav = styled.nav(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[5],
  fontSize: theme.font.size.sm,
}))

export const NavLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== '$isActive',
})<{ $isActive: boolean }>(({ theme, $isActive }) => ({
  color: $isActive ? theme.color.text.primary : theme.color.text.tertiary,
  textDecoration: $isActive ? 'underline' : 'none',
  textUnderlinePosition: 'from-font',
  transition: 'color 0.2s',
  '&:hover': { color: theme.color.text.primary },
}))
