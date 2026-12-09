'use client'

import styled from '@emotion/styled'

type Trend = 'up' | 'down' | 'flat'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[5],
  padding: theme.space[5],
  borderRadius: theme.radius.md,
  border: `1px solid ${theme.color.border.subtle}`,
  background: theme.color.bg.surface,
}))

export const Header = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[3],
  flexWrap: 'wrap',
}))

export const Title = styled.h2(({ theme }) => ({
  fontSize: theme.font.size.sm,
  fontWeight: theme.font.weight.medium,
  color: theme.color.text.secondary,
}))

export const Main = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: theme.space[3],
  flexWrap: 'wrap',
}))

export const Label = styled.dt(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))

export const Profit = styled.dd<{ $trend: Trend }>(({ theme, $trend }) => ({
  fontSize: theme.font.size.xl,
  fontWeight: theme.font.weight.semibold,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: theme.font.lineHeight.tight,
  overflowWrap: 'anywhere',
  color: $trend === 'flat' ? theme.color.text.primary : theme.color.trend[$trend],
}))

export const Rate = styled.dd<{ $trend: Trend }>(({ theme, $trend }) => ({
  fontSize: theme.font.size.lg,
  fontWeight: theme.font.weight.semibold,
  fontVariantNumeric: 'tabular-nums',
  color: $trend === 'flat' ? theme.color.text.primary : theme.color.trend[$trend],
}))

export const Pair = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
}))

export const Details = styled.dl(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: theme.space[4],
  paddingTop: theme.space[4],
  borderTop: `1px solid ${theme.color.border.subtle}`,
}))

export const Value = styled.dd(({ theme }) => ({
  fontSize: theme.font.size.md,
  fontVariantNumeric: 'tabular-nums',
  overflowWrap: 'anywhere',
}))

export const Note = styled.p(({ theme }) => ({
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
}))

export const Empty = styled.p(({ theme }) => ({
  padding: `${theme.space[6]}px 0`,
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
  textAlign: 'center',
}))
