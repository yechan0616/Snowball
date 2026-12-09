'use client'

import styled from '@emotion/styled'

import type { Trend } from '@snowball/calc'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[6],
  paddingTop: theme.space[8],
  borderTop: `1px solid ${theme.color.border.subtle}`,
}))

export const Header = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[4],
  flexWrap: 'wrap',
}))

export const Title = styled.h2(({ theme }) => ({
  fontSize: theme.font.size.sm,
  fontWeight: theme.font.weight.regular,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const Main = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: `${theme.space[2]}px ${theme.space[6]}px`,
  flexWrap: 'wrap',
}))

export const Label = styled.dt(({ theme }) => ({
  fontSize: theme.font.size.sm,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const Profit = styled.dd<{ $trend: Trend }>(({ theme, $trend }) => ({
  fontSize: theme.font.size['2xl'],
  fontWeight: theme.font.weight.medium,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: theme.font.lineHeight.tight,
  letterSpacing: '-0.02em',
  overflowWrap: 'anywhere',
  color: $trend === 'flat' ? theme.color.text.primary : theme.color.trend[$trend],
}))

export const Rate = styled.dd<{ $trend: Trend }>(({ theme, $trend }) => ({
  fontSize: theme.font.size.lg,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: theme.font.lineHeight.tight,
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
}))

export const Value = styled.dd({
  fontVariantNumeric: 'tabular-nums',
  overflowWrap: 'anywhere',
})

export const Note = styled.p(({ theme }) => ({
  fontSize: theme.font.size.xs,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const Empty = styled.p(({ theme }) => ({
  color: theme.color.text.tertiary,
}))
