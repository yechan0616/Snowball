import '@emotion/react'
import type { AppTheme } from '@snowball/theme'

declare module '@emotion/react' {
  export interface Theme extends AppTheme {}
}
