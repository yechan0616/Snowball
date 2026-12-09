'use client'

import styled from '@emotion/styled'

import { lightColor } from '@snowball/theme'

type Trend = 'up' | 'down' | 'flat'

const CARD_WIDTH = 1080
const CARD_HEIGHT = 1350
const CARD_PADDING = 96

const trendColor = (trend: Trend) =>
  trend === 'flat' ? lightColor.text.primary : lightColor.trend[trend]

export const Card = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  width: CARD_WIDTH,
  height: CARD_HEIGHT,
  padding: CARD_PADDING,
  fontFamily: theme.font.family.sans,
  color: lightColor.text.primary,
  background: lightColor.bg.surface,
}))

export const Top = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
}))

export const Name = styled.div(({ theme }) => ({
  fontSize: 64,
  fontWeight: theme.font.weight.semibold,
  lineHeight: theme.font.lineHeight.tight,
}))

export const Symbol = styled.div({
  fontSize: 36,
  color: lightColor.text.tertiary,
})

export const Profit = styled.div<{ $trend: Trend }>(({ theme, $trend }) => ({
  marginTop: theme.space[12],
  fontSize: 120,
  fontWeight: theme.font.weight.semibold,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.1,
  color: trendColor($trend),
}))

export const Rate = styled.div<{ $trend: Trend }>(({ theme, $trend }) => ({
  fontSize: 64,
  fontWeight: theme.font.weight.semibold,
  fontVariantNumeric: 'tabular-nums',
  color: trendColor($trend),
}))

export const Rows = styled.dl(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  columnGap: theme.space[12],
  rowGap: theme.space[6],
  paddingTop: theme.space[12],
  borderTop: `2px solid ${lightColor.border.subtle}`,
  fontSize: 36,
}))

export const Label = styled.dt({ color: lightColor.text.secondary })

export const Value = styled.dd({
  textAlign: 'right',
  fontVariantNumeric: 'tabular-nums',
})

export const Footer = styled.div(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
  gap: theme.space[6],
  fontSize: 28,
  color: lightColor.text.tertiary,
}))

export const Brand = styled.div(({ theme }) => ({
  fontSize: 40,
  fontWeight: theme.font.weight.semibold,
  color: lightColor.text.primary,
}))
