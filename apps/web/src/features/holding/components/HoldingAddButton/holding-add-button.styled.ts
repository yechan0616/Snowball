'use client'

import styled from '@emotion/styled'
import Link from 'next/link'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
}))

export const Status = styled.p(({ theme }) => ({
  display: 'flex',
  gap: theme.space[2],
  fontSize: theme.font.size.xs,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const StatusLink = styled(Link)(({ theme }) => ({
  color: theme.color.text.primary,
  textDecoration: 'underline',
  textUnderlinePosition: 'from-font',
}))
