'use client'

import styled from '@emotion/styled'

type Trend = 'up' | 'down' | 'flat'

export const Group = styled.section(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[2],
}))

export const GroupTitle = styled.h2(({ theme }) => ({
  fontSize: theme.font.size.sm,
  fontWeight: theme.font.weight.medium,
  color: theme.color.text.secondary,
}))

export const List = styled.ul(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  borderRadius: theme.radius.md,
  border: `1px solid ${theme.color.border.subtle}`,
  background: theme.color.bg.surface,
  overflow: 'hidden',
}))

export const Row = styled.button(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  gap: theme.space[3],
  width: '100%',
  padding: `${theme.space[3]}px ${theme.space[4]}px`,
  border: 0,
  borderTop: `1px solid ${theme.color.border.subtle}`,
  background: 'transparent',
  textAlign: 'left',
  cursor: 'pointer',
  'li:first-of-type > &': { borderTop: 0 },
  '&:hover': { background: theme.color.bg.subtle },
}))

export const Left = styled.span(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
  minWidth: 0,
}))

export const Name = styled.span(({ theme }) => ({
  fontSize: theme.font.size.md,
  fontWeight: theme.font.weight.medium,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}))

export const Meta = styled.span(({ theme }) => ({
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
  fontVariantNumeric: 'tabular-nums',
}))

export const Right = styled.span(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: theme.space[1],
  flexShrink: 0,
  fontVariantNumeric: 'tabular-nums',
}))

export const Profit = styled.span<{ $trend: Trend }>(({ theme, $trend }) => ({
  fontSize: theme.font.size.md,
  fontWeight: theme.font.weight.medium,
  color: $trend === 'flat' ? theme.color.text.primary : theme.color.trend[$trend],
}))

export const Small = styled.span<{ $trend?: Trend }>(({ theme, $trend = 'flat' }) => ({
  fontSize: theme.font.size.xs,
  color: $trend === 'flat' ? theme.color.text.tertiary : theme.color.trend[$trend],
}))
