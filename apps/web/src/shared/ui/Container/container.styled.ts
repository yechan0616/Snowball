'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.main(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[12],
  width: '100%',
  maxWidth: theme.size.content + theme.space[6] * 2,
  margin: '0 auto',
  padding: `${theme.space[8]}px ${theme.space[5]}px ${theme.space[16]}px`,
  [theme.mq.md]: {
    padding: `${theme.space[16]}px ${theme.space[6]}px ${theme.space[16]}px`,
  },
}))
