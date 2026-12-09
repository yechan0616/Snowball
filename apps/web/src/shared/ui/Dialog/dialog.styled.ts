'use client'

import styled from '@emotion/styled'

export const Dialog = styled.dialog(({ theme }) => ({
  width: `min(100% - ${theme.space[8]}px, ${theme.size.content - theme.space[16] * 2}px)`,
  margin: 'auto',
  padding: theme.space[8],
  border: 0,
  borderRadius: theme.radius.lg,
  color: theme.color.text.primary,
  background: theme.color.bg.elevated,
  boxShadow: '0 24px 64px rgba(0, 0, 0, 0.12)',
  '&::backdrop': { background: 'rgba(0, 0, 0, 0.24)' },
}))

export const Title = styled.h2(({ theme }) => ({
  fontSize: theme.font.size.md,
  fontWeight: theme.font.weight.medium,
}))

export const Body = styled.div(({ theme }) => ({
  marginTop: theme.space[2],
  fontSize: theme.font.size.sm,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.secondary,
}))

export const Actions = styled.div(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: `0 ${theme.space[5]}px`,
  marginTop: theme.space[8],
}))
