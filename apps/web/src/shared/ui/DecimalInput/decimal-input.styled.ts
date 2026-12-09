'use client'

import styled from '@emotion/styled'

export const Box = styled.div<{ $isInvalid: boolean }>(({ theme, $isInvalid }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[2],
  height: theme.size.control,
  borderBottom: `1px solid ${$isInvalid ? theme.color.status.warning : theme.color.border.strong}`,
  transition: 'border-color 0.2s',
  '&:focus-within': {
    borderColor: $isInvalid ? theme.color.status.warning : theme.color.border.focus,
  },
}))

export const Input = styled.input(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  height: '100%',
  padding: 0,
  border: 0,
  outline: 'none',
  background: 'transparent',
  fontSize: theme.font.size.md,
  fontVariantNumeric: 'tabular-nums',
  '&::placeholder': { color: theme.color.border.strong },
}))

export const Unit = styled.span(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.tertiary,
}))
