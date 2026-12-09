'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.footer(({ theme }) => ({
  maxWidth: theme.size.content,
  margin: '0 auto',
  padding: `${theme.space[8]}px ${theme.space[4]}px`,
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
  fontSize: theme.font.size.xs,
  color: theme.color.text.tertiary,
}))
