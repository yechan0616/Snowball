'use client'

import styled from '@emotion/styled'

export const List = styled.div(({ theme }) => ({
  display: 'inline-flex',
  alignSelf: 'flex-start',
  gap: theme.space[1],
  padding: theme.space[1],
  borderRadius: theme.radius.full,
  background: theme.color.bg.subtle,
}))

export const Tab = styled.button<{ $isActive: boolean }>(({ theme, $isActive }) => ({
  minWidth: 88,
  height: theme.size.control - theme.space[2],
  padding: `0 ${theme.space[4]}px`,
  border: 0,
  borderRadius: theme.radius.full,
  fontSize: theme.font.size.sm,
  fontWeight: $isActive ? theme.font.weight.semibold : theme.font.weight.medium,
  color: $isActive ? theme.color.text.primary : theme.color.text.secondary,
  background: $isActive ? theme.color.bg.surface : 'transparent',
  boxShadow: $isActive ? `0 0 0 1px ${theme.color.border.subtle}` : 'none',
  cursor: 'pointer',
  transition: 'background 150ms, color 150ms',
}))
