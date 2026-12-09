'use client'

import styled from '@emotion/styled'

import type { Trend } from '@snowball/calc'

export const Groups = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[8],
}))

export const Group = styled.section(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
}))

export const GroupTitle = styled.h2(({ theme }) => ({
  fontSize: theme.font.size.sm,
  fontWeight: theme.font.weight.regular,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const List = styled.ul({
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

export const Row = styled.button(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  gap: theme.space[4],
  width: '100%',
  padding: `${theme.space[3]}px 0`,
  border: 0,
  background: 'transparent',
  textAlign: 'left',
  cursor: 'pointer',
  '&:hover span:first-of-type > span:first-of-type': { color: theme.color.text.tertiary },
}))

export const Left = styled.span({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
})

export const Name = styled.span(({ theme }) => ({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  textDecoration: 'underline',
  textUnderlinePosition: 'from-font',
  transition: 'color 0.2s',
  color: theme.color.text.primary,
}))

export const Meta = styled.span(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.muted,
  fontVariantNumeric: 'tabular-nums',
}))

export const Right = styled.span({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  flexShrink: 0,
  fontVariantNumeric: 'tabular-nums',
})

export const Profit = styled.span<{ $trend: Trend }>(({ theme, $trend }) => ({
  color: $trend === 'flat' ? theme.color.text.primary : theme.color.trend[$trend],
}))

export const Small = styled.span<{ $trend?: Trend }>(({ theme, $trend = 'flat' }) => ({
  fontSize: theme.font.size.sm,
  color: $trend === 'flat' ? theme.color.text.tertiary : theme.color.trend[$trend],
}))
