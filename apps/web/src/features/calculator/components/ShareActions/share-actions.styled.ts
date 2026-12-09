'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[2],
}))

export const Buttons = styled.div(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: theme.space[2],
}))

export const Status = styled.p(({ theme }) => ({
  minHeight: theme.font.size.xs * theme.font.lineHeight.normal,
  fontSize: theme.font.size.xs,
  color: theme.color.text.secondary,
  textAlign: 'center',
}))

export const Offscreen = styled.div({
  position: 'fixed',
  top: 0,
  left: -10000,
  pointerEvents: 'none',
})
