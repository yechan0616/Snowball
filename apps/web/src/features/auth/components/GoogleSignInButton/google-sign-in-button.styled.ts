'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.space[2],
  minHeight: theme.size.control,
}))

export const Slot = styled.div({ display: 'flex', justifyContent: 'center' })

export const Message = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
  textAlign: 'center',
}))
