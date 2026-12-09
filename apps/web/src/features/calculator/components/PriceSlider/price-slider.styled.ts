'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[2],
}))

export const Header = styled.div(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  gap: theme.space[2],
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
}))

export const Value = styled.output(({ theme }) => ({
  fontSize: theme.font.size.sm,
  fontVariantNumeric: 'tabular-nums',
  color: theme.color.text.primary,
}))

export const Range = styled.input(({ theme }) => ({
  width: '100%',
  height: theme.size.control - theme.space[4],
  accentColor: theme.color.action.primary,
  cursor: 'pointer',
}))

export const Scale = styled.div(({ theme }) => ({
  position: 'relative',
  height: theme.space[4],
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
  fontVariantNumeric: 'tabular-nums',
}))

export const Tick = styled.span<{ $at: number; $align: 'start' | 'center' | 'end' }>(
  ({ $at, $align }) => ({
    position: 'absolute',
    left: `${$at}%`,
    transform: { start: 'none', center: 'translateX(-50%)', end: 'translateX(-100%)' }[$align],
  }),
)
