'use client'

import styled from '@emotion/styled'

export const Input = styled.input<{ $isInvalid: boolean }>(({ theme, $isInvalid }) => ({
  width: '100%',
  height: theme.size.control,
  padding: `0 ${theme.space[4]}px`,
  borderRadius: theme.radius.sm,
  border: `1px solid ${$isInvalid ? theme.color.status.warning : theme.color.border.strong}`,
  background: theme.color.bg.surface,
  fontSize: theme.font.size.md,
  outline: 'none',
  '&:focus': { borderColor: $isInvalid ? theme.color.status.warning : theme.color.focus.ring },
  '&:read-only': { color: theme.color.text.secondary, background: theme.color.bg.subtle },
}))
