'use client'

import styled from '@emotion/styled'

export const Box = styled.div<{ $isInvalid: boolean }>(({ theme, $isInvalid }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[2],
  height: theme.size.control,
  padding: `0 ${theme.space[4]}px`,
  borderRadius: theme.radius.sm,
  border: `1px solid ${$isInvalid ? theme.color.status.warning : theme.color.border.strong}`,
  background: theme.color.bg.surface,
  '&:focus-within': {
    borderColor: $isInvalid ? theme.color.status.warning : theme.color.focus.ring,
  },
}))

export const Input = styled.input(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  height: '100%',
  border: 0,
  outline: 'none',
  background: 'transparent',
  fontSize: theme.font.size.md,
  fontVariantNumeric: 'tabular-nums',
  textAlign: 'right',
  '&::placeholder': { color: theme.color.text.tertiary },
}))

export const Unit = styled.span(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.tertiary,
}))
