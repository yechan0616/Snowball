'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div({ position: 'relative' })

export const Input = styled.input(({ theme }) => ({
  width: '100%',
  height: theme.size.control,
  padding: `0 ${theme.space[4]}px`,
  borderRadius: theme.radius.sm,
  border: `1px solid ${theme.color.border.strong}`,
  background: theme.color.bg.surface,
  fontSize: theme.font.size.md,
  outline: 'none',
  '&:focus': { borderColor: theme.color.focus.ring },
  '&::placeholder': { color: theme.color.text.tertiary },
}))

export const List = styled.ul(({ theme }) => ({
  position: 'absolute',
  top: `calc(100% + ${theme.space[1]}px)`,
  left: 0,
  right: 0,
  zIndex: theme.zIndex.dialog,
  maxHeight: 320,
  overflowY: 'auto',
  margin: 0,
  padding: theme.space[1],
  listStyle: 'none',
  borderRadius: theme.radius.md,
  border: `1px solid ${theme.color.border.subtle}`,
  background: theme.color.bg.elevated,
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
}))

export const Option = styled.li<{ $isActive: boolean }>(({ theme, $isActive }) => ({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: theme.space[3],
  minHeight: theme.size.control - theme.space[2],
  padding: `${theme.space[2]}px ${theme.space[3]}px`,
  borderRadius: theme.radius.sm,
  background: $isActive ? theme.color.bg.subtle : 'transparent',
  cursor: 'pointer',
}))

export const Name = styled.span(({ theme }) => ({
  fontSize: theme.font.size.md,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}))

export const Meta = styled.span(({ theme }) => ({
  flexShrink: 0,
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
  fontVariantNumeric: 'tabular-nums',
}))

export const Status = styled.li(({ theme }) => ({
  padding: `${theme.space[3]}px`,
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))

export const Selected = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[3],
  minHeight: theme.size.control,
  padding: `0 ${theme.space[2]}px 0 ${theme.space[4]}px`,
  borderRadius: theme.radius.sm,
  border: `1px solid ${theme.color.border.strong}`,
  background: theme.color.bg.surface,
}))

export const SelectedText = styled.span(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  gap: theme.space[2],
  minWidth: 0,
  fontSize: theme.font.size.md,
}))
