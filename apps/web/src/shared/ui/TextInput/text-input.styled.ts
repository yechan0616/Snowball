'use client'

import styled from '@emotion/styled'

export const Input = styled.input<{ $isInvalid: boolean }>(({ theme, $isInvalid }) => ({
  width: '100%',
  height: theme.size.control,
  padding: 0,
  border: 0,
  borderBottom: `1px solid ${$isInvalid ? theme.color.status.warning : theme.color.border.strong}`,
  borderRadius: 0,
  background: 'transparent',
  fontSize: theme.font.size.md,
  outline: 'none',
  transition: 'border-color 0.2s',
  '&:focus': { borderColor: $isInvalid ? theme.color.status.warning : theme.color.border.focus },
  '&:read-only': { color: theme.color.text.secondary, borderBottomColor: 'transparent' },
  '&::placeholder': { color: theme.color.border.strong },
}))
