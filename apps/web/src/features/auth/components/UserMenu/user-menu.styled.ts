'use client'

import styled from '@emotion/styled'
import Link from 'next/link'

export const Item = styled(Link)(({ theme }) => ({
  fontSize: theme.font.size.sm,
  fontWeight: theme.font.weight.medium,
  color: theme.color.text.primary,
  textDecoration: 'none',
  maxWidth: 120,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}))

export const Placeholder = styled.span(({ theme }) => ({
  display: 'inline-block',
  width: theme.space[10],
}))
