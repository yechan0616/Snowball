'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[3],
  padding: theme.space[4],
  borderRadius: theme.radius.md,
  background: theme.color.bg.subtle,
}))

export const Header = styled.div({
  display: 'flex',
  justifyContent: 'flex-end',
})

export const Result = styled.dl(({ theme }) => ({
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

export const Value = styled.dd(({ theme }) => ({
  fontSize: theme.font.size.lg,
  fontWeight: theme.font.weight.semibold,
  fontVariantNumeric: 'tabular-nums',
}))

export const Note = styled.p(({ theme }) => ({
  fontSize: theme.font.size.xs,
  color: theme.color.text.secondary,
}))
