'use client'

import styled from '@emotion/styled'
import Link from 'next/link'

export const Form = styled.form(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
}))

export const Error = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.status.danger,
}))

export const Switch = styled.p(({ theme }) => ({
  display: 'flex',
  justifyContent: 'center',
  gap: theme.space[2],
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))

export const SwitchLink = styled(Link)(({ theme }) => ({
  color: theme.color.text.primary,
  fontWeight: theme.font.weight.medium,
}))
