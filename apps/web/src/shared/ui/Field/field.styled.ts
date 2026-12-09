'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
}))

export const Header = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: theme.space[2],
}))

export const Label = styled.label(({ theme }) => ({
  fontSize: theme.font.size.sm,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const Aside = styled.div(({ theme }) => ({
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
}))

export const Message = styled.div<{ $tone: 'hint' | 'error' }>(({ theme, $tone }) => ({
  fontSize: theme.font.size.xs,
  lineHeight: theme.font.lineHeight.label,
  color: $tone === 'error' ? theme.color.status.warning : theme.color.text.tertiary,
}))
