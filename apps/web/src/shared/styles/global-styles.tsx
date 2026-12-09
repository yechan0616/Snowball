'use client'

import { Global, css, type Theme } from '@emotion/react'

import { cssVars } from '@snowball/theme'

const globalStyles = (theme: Theme) => css`
  :root {
    color-scheme: light dark;
    ${cssVars.light}
  }

  @media (prefers-color-scheme: dark) {
    :root {
      ${cssVars.dark}
    }
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  * {
    margin: 0;
    padding: 0;
  }

  body {
    font-family: ${theme.font.family.sans};
    font-size: ${theme.font.size.md}px;
    line-height: ${theme.font.lineHeight.normal};
    color: ${theme.color.text.primary};
    background: ${theme.color.bg.base};
    -webkit-font-smoothing: antialiased;
    word-break: keep-all;
  }

  a {
    color: inherit;
  }

  button,
  input,
  textarea,
  select {
    font: inherit;
    color: inherit;
  }

  :focus-visible {
    outline: 2px solid ${theme.color.focus.ring};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`

export function GlobalStyles() {
  return <Global styles={globalStyles} />
}
