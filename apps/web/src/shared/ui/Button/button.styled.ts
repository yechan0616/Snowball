'use client'

import styled from '@emotion/styled'

type Variant = 'primary' | 'secondary' | 'ghost'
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
    color: $variant === 'primary' ? theme.color.action.primaryText : theme.color.text.primary,
    background: $variant === 'primary' ? theme.color.action.primary : 'transparent',
    textDecoration: $variant === 'ghost' ? 'underline' : 'none',
    textUnderlineOffset: 3,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
  }),
)
