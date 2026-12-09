'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.space[2],
  fontSize: theme.font.size.sm,
  lineHeight: theme.font.lineHeight.label,
  color: theme.color.text.secondary,
}))
