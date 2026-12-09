'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.main(({ theme }) => ({
  width: '100%',
  maxWidth: theme.size.content,
  minHeight: `calc(100dvh - ${theme.size.header}px)`,
  margin: '0 auto',
  padding: `${theme.space[6]}px ${theme.space[4]}px`,
}))
