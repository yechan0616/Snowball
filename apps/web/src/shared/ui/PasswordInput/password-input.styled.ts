'use client'

import styled from '@emotion/styled'

export const Box = styled.div<{ $isInvalid: boolean }>(({ theme, $isInvalid }) => ({
  display: 'flex',
  alignItems: 'center',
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
}))

export const Toggle = styled.button(({ theme }) => ({
  height: '100%',
  padding: `0 0 0 ${theme.space[3]}px`,
  border: 0,
  background: 'transparent',
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
  textDecoration: 'underline',
  textUnderlinePosition: 'from-font',
  cursor: 'pointer',
}))
