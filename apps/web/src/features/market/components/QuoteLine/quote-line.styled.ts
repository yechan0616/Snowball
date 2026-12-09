'use client'

import styled from '@emotion/styled'

type Trend = 'up' | 'down' | 'flat'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'baseline',
  columnGap: theme.space[2],
  rowGap: theme.space[1],
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
}))

export const Price = styled.span(({ theme }) => ({
  fontSize: theme.font.size.sm,
  fontWeight: theme.font.weight.medium,
  fontVariantNumeric: 'tabular-nums',
  color: theme.color.text.primary,
}))

export const Change = styled.span<{ $trend: Trend }>(({ theme, $trend }) => ({
  fontSize: theme.font.size.sm,
  fontVariantNumeric: 'tabular-nums',
  color: $trend === 'flat' ? theme.color.text.secondary : theme.color.trend[$trend],
}))

export const Warning = styled.span(({ theme }) => ({
  color: theme.color.status.warning,
}))
