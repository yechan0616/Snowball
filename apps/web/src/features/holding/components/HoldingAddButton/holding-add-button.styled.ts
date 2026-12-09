'use client'

import styled from '@emotion/styled'
import Link from 'next/link'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[2],
}))

export const Status = styled.p(({ theme }) => ({
  display: 'flex',
  justifyContent: 'center',
  gap: theme.space[2],
  fontSize: theme.font.size.xs,
  color: theme.color.text.secondary,
}))

export const StatusLink = styled(Link)(({ theme }) => ({
  color: theme.color.text.primary,
  fontWeight: theme.font.weight.medium,
}))
