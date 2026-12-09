'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.footer(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
  width: '100%',
  maxWidth: theme.size.content + theme.space[6] * 2,
  margin: '0 auto',
  padding: `0 ${theme.space[5]}px ${theme.space[12]}px`,
  fontSize: theme.font.size.xs,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.tertiary,
  [theme.mq.md]: { padding: `0 ${theme.space[6]}px ${theme.space[16]}px` },
  a: {
    textDecoration: 'underline',
    textUnderlinePosition: 'from-font',
    transition: 'color 0.2s',
  },
  'a:hover': { color: theme.color.text.primary },
}))
