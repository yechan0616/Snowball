'use client'

import styled from '@emotion/styled'

export const Wrapper = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[6],
}))

export const Header = styled.header(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[1],
}))

export const Title = styled.h1(({ theme }) => ({
  fontSize: theme.font.size.lg,
  fontWeight: theme.font.weight.semibold,
  lineHeight: theme.font.lineHeight.tight,
}))

export const Description = styled.p(({ theme }) => ({
  fontSize: theme.font.size.sm,
  color: theme.color.text.secondary,
}))

export const Columns = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[6],
  [theme.mq.lg]: {
    display: 'grid',
    gridTemplateColumns: `${theme.size.form}px 1fr`,
    alignItems: 'start',
    gap: theme.space[8],
  },
}))

export const Form = styled.section(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[5],
  width: '100%',
  maxWidth: theme.size.form,
  [theme.mq.md]: { margin: '0 auto' },
  [theme.mq.lg]: { margin: 0 },
}))

export const Result = styled.section(({ theme }) => ({
  width: '100%',
  maxWidth: theme.size.form,
  [theme.mq.md]: { margin: '0 auto' },
  [theme.mq.lg]: {
    position: 'sticky',
    top: theme.size.header + theme.space[6],
    maxWidth: 'none',
    margin: 0,
  },
}))
