'use client'

import styled from '@emotion/styled'

export const Dialog = styled.dialog(({ theme }) => ({
  width: `min(100% - ${theme.space[8]}px, ${theme.size.form}px)`,
  margin: 'auto',
  padding: theme.space[6],
  border: `1px solid ${theme.color.border.subtle}`,
  borderRadius: theme.radius.md,
  color: theme.color.text.primary,
  background: theme.color.bg.elevated,
  boxShadow: '0 16px 48px rgba(0, 0, 0, 0.2)',
  '&::backdrop': { background: 'rgba(0, 0, 0, 0.4)' },
}))

export const Title = styled.h2(({ theme }) => ({
  fontSize: theme.font.size.lg,
  fontWeight: theme.font.weight.semibold,
}))

export const Body = styled.div(({ theme }) => ({
  marginTop: theme.space[3],
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))

export const Actions = styled.div(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: theme.space[2],
  marginTop: theme.space[6],
}))
