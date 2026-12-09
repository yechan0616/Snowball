'use client'

import styled from '@emotion/styled'

export const Fields = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[8],
}))

export const Footer = styled.div({
  display: 'flex',
})
