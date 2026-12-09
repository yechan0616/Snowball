'use client'

import styled from '@emotion/styled'
import Link from 'next/link'

export const Wrapper = styled.header(({ theme }) => ({
  position: 'sticky',
  top: 0,
  zIndex: theme.zIndex.header,
  height: theme.size.header,
  borderBottom: `1px solid ${theme.color.border.subtle}`,
  background: theme.color.bg.surface,
}))

export const Inner = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[4],
  height: '100%',
  maxWidth: theme.size.content,
  margin: '0 auto',
  padding: `0 ${theme.space[4]}px`,
}))

export const Brand = styled(Link)(({ theme }) => ({
  fontSize: theme.font.size.md,
  fontWeight: theme.font.weight.semibold,
  textDecoration: 'none',
}))

export const Nav = styled.nav(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[4],
}))

export const NavLink = styled(Link)(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
  textDecoration: 'none',
  '&:hover': { color: theme.color.text.primary },
}))
