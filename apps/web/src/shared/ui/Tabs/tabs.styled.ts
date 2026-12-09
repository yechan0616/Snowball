'use client'

import styled from '@emotion/styled'

export const List = styled.div(({ theme }) => ({
  display: 'flex',
  gap: theme.space[6],
  borderBottom: `1px solid ${theme.color.border.subtle}`,
}))

export const Tab = styled.button<{ $isActive: boolean }>(({ theme, $isActive }) => ({
  position: 'relative',
  minHeight: theme.size.control,
  padding: 0,
  border: 0,
  background: 'none',
  fontSize: theme.font.size.sm,
  color: $isActive ? theme.color.text.primary : theme.color.text.tertiary,
  cursor: 'pointer',
  transition: 'color 0.2s',
  '&:hover': { color: theme.color.text.primary },
  '&::after': {
    content: '""',
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -1,
    height: 1,
    background: theme.color.text.primary,
    transform: $isActive ? 'scaleX(1)' : 'scaleX(0)',
    transition: 'transform 0.3s cubic-bezier(0.19, 1, 0.22, 1)',
  },
}))
