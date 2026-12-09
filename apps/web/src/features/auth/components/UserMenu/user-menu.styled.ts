'use client'

import styled from '@emotion/styled'
import Link from 'next/link'

export const Item = styled(Link)(({ theme }) => ({
  maxWidth: 120,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  color: theme.color.text.tertiary,
  transition: 'color 0.2s',
  '&:hover': { color: theme.color.text.primary },
}))

export const Placeholder = styled.span(({ theme }) => ({
  display: 'inline-block',
  width: theme.space[10],
}))
