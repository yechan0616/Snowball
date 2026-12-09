'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.space[4],
  padding: `${theme.space[12]}px ${theme.space[4]}px`,
  textAlign: 'center',
  color: theme.color.text.secondary,
}))
