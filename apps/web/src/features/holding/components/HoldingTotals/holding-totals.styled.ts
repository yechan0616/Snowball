'use client'

import styled from '@emotion/styled'

import type { Trend } from '@snowball/calc'

export const Wrapper = styled.section(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[6],
}))

export const Total = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
}))

export const Label = styled.span(({ theme }) => ({
  fontSize: theme.font.size.sm,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const Value = styled.div(({ theme }) => ({
  fontSize: theme.font.size['2xl'],
  fontWeight: theme.font.weight.medium,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: theme.font.lineHeight.tight,
  letterSpacing: '-0.02em',
  overflowWrap: 'anywhere',
}))

export const Change = styled.div<{ $trend: Trend }>(({ theme, $trend }) => ({
  display: 'flex',
  gap: theme.space[2],
  marginTop: theme.space[1],
  fontVariantNumeric: 'tabular-nums',
  color: $trend === 'flat' ? theme.color.text.primary : theme.color.trend[$trend],
}))

export const Markets = styled.dl(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: theme.space[4],
}))

export const Market = styled.div({
  display: 'flex',
  flexDirection: 'column',
})

export const MarketValue = styled.dd({
  fontVariantNumeric: 'tabular-nums',
})

export const MarketChange = styled.dd<{ $trend: Trend }>(({ theme, $trend }) => ({
  fontSize: theme.font.size.sm,
  fontVariantNumeric: 'tabular-nums',
  color: $trend === 'flat' ? theme.color.text.secondary : theme.color.trend[$trend],
}))

export const Notes = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  fontSize: theme.font.size.xs,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const Warning = styled.p(({ theme }) => ({ color: theme.color.status.warning }))
