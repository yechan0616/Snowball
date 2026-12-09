'use client'

import styled from '@emotion/styled'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'md' | 'sm'

export const Button = styled.button<{ $variant: Variant; $size: Size }>(
  ({ theme, $variant, $size }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space[2],
    height: $size === 'md' ? theme.size.control : theme.size.control - theme.space[4],
    padding: `0 ${$size === 'md' ? theme.space[5] : theme.space[3]}px`,
    borderRadius: theme.radius.sm,
    border: $variant === 'secondary' ? `1px solid ${theme.color.border.strong}` : 0,
    fontSize: $size === 'md' ? theme.font.size.md : theme.font.size.sm,
    fontWeight: theme.font.weight.medium,
    color: {
      primary: theme.color.action.primaryText,
      danger: theme.color.action.primaryText,
      secondary: theme.color.text.primary,
      ghost: theme.color.text.primary,
    }[$variant],
    background: {
      primary: theme.color.action.primary,
      danger: theme.color.status.danger,
      secondary: 'transparent',
      ghost: 'transparent',
    }[$variant],
    textDecoration: $variant === 'ghost' ? 'underline' : 'none',
    textUnderlineOffset: 3,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
  }),
)
