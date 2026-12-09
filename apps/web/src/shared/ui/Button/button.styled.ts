'use client'

import styled from '@emotion/styled'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'md' | 'sm'

export const Button = styled.button<{ $variant: Variant; $size: Size }>(
  ({ theme, $variant, $size }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.space[2],
    minHeight: $size === 'md' ? theme.size.control : theme.space[8],
    padding: 0,
    border: 0,
    background: 'none',
    fontSize: $size === 'md' ? theme.font.size.md : theme.font.size.sm,
    fontWeight: $variant === 'primary' ? theme.font.weight.medium : theme.font.weight.regular,
    color: {
      primary: theme.color.text.primary,
      secondary: theme.color.text.secondary,
      ghost: theme.color.text.tertiary,
      danger: theme.color.status.danger,
    }[$variant],
    textDecoration: 'underline',
    textUnderlinePosition: 'from-font',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    transition: 'color 0.2s, opacity 0.2s',
    '&:hover:not(:disabled)': {
      color: $variant === 'danger' ? theme.color.status.danger : theme.color.text.primary,
      opacity: $variant === 'danger' ? 0.7 : 1,
    },
    '&:disabled': { color: theme.color.border.strong, cursor: 'not-allowed' },
  }),
)
