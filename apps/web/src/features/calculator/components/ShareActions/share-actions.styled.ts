'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
}))

export const Buttons = styled.div(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: `0 ${theme.space[5]}px`,
}))

export const Status = styled.p(({ theme }) => ({
  minHeight: theme.font.size.xs * theme.font.lineHeight.label,
  fontSize: theme.font.size.xs,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
}))

export const Offscreen = styled.div({
  position: 'fixed',
  top: 0,
  left: -10000,
  pointerEvents: 'none',
})
