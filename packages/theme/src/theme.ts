import { colorVars } from './css-vars'
import { animation } from './tokens/animation'
import { breakpoint, radius, size, space, zIndex } from './tokens/layout'
import { font } from './tokens/typography'

const mq = {
  md: `@media (min-width: ${breakpoint.md}px)`,
  lg: `@media (min-width: ${breakpoint.lg}px)`,
} as const

export const theme = {
  color: colorVars,
  font,
  space,
  radius,
  size,
  breakpoint,
  zIndex,
  mq,
  animation,
}

export type AppTheme = typeof theme
