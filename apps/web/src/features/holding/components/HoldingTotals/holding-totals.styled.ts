'use client'

import styled from '@emotion/styled'

type Trend = 'up' | 'down' | 'flat'

export const Wrapper = styled.section(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
  padding: theme.space[5],
  borderRadius: theme.radius.md,
  border: `1px solid ${theme.color.border.subtle}`,
  background: theme.color.bg.surface,
}))

export const Label = styled.span(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))

export const Value = styled.div(({ theme }) => ({
  fontSize: theme.font.size.xl,
  fontWeight: theme.font.weight.semibold,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: theme.font.lineHeight.tight,
  overflowWrap: 'anywhere',
}))

export const Change = styled.div<{ $trend: Trend }>(({ theme, $trend }) => ({
  display: 'flex',
  gap: theme.space[2],
  fontSize: theme.font.size.md,
  fontWeight: theme.font.weight.medium,
  fontVariantNumeric: 'tabular-nums',
  color: $trend === 'flat' ? theme.color.text.primary : theme.color.trend[$trend],
}))

export const Markets = styled.dl(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: theme.space[4],
  paddingTop: theme.space[4],
  borderTop: `1px solid ${theme.color.border.subtle}`,
}))

export const Market = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
}))

export const MarketValue = styled.dd(({ theme }) => ({
  fontSize: theme.font.size.md,
  fontVariantNumeric: 'tabular-nums',
}))

export const MarketChange = styled.dd<{ $trend: Trend }>(({ theme, $trend }) => ({
  fontSize: theme.font.size.sm,
  fontVariantNumeric: 'tabular-nums',
  color: $trend === 'flat' ? theme.color.text.secondary : theme.color.trend[$trend],
}))

export const Notes = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
}))

export const Warning = styled.p(({ theme }) => ({ color: theme.color.status.warning }))
