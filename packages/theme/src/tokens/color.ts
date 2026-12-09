const palette = {
  white: '#ffffff',
  gray50: '#f7f7f8',
  gray100: '#eeeef0',
  gray200: '#e4e4e7',
  gray300: '#c9c9ce',
  gray500: '#71717a',
  gray600: '#727272',
  gray700: '#484848',
  gray900: '#111111',
  dark950: '#0e0e10',
  dark900: '#151517',
  dark800: '#1f1f22',
  dark700: '#2a2a2e',
  dark400: '#8b8b93',
  dark300: '#b4b4bb',
  dark100: '#ededef',
  red600: '#d6293a',
  red400: '#ff6369',
  blue600: '#2f6fe4',
  blue400: '#6b9bff',
  amber600: '#b26b00',
  amber400: '#f0a830',
}

export const lightColor = {
  bg: {
    base: palette.white,
    surface: palette.white,
    elevated: palette.white,
    subtle: palette.gray50,
  },
  text: {
    primary: palette.gray900,
    secondary: palette.gray700,
    tertiary: palette.gray500,
    muted: palette.gray600,
  },
  border: {
    subtle: palette.gray100,
    strong: palette.gray200,
    focus: palette.gray900,
  },
  trend: {
    up: palette.red600,
    down: palette.blue600,
    upBg: 'rgba(214, 41, 58, 0.06)',
    downBg: 'rgba(47, 111, 228, 0.06)',
  },
  action: {
    primary: palette.gray900,
    primaryText: palette.white,
  },
  focus: {
    ring: palette.gray900,
  },
  status: {
    danger: palette.red600,
    warning: palette.amber600,
  },
}

export type ColorTokens = typeof lightColor

export const darkColor: ColorTokens = {
  bg: {
    base: palette.dark950,
    surface: palette.dark950,
    elevated: palette.dark900,
    subtle: palette.dark900,
  },
  text: {
    primary: palette.dark100,
    secondary: palette.dark300,
    tertiary: palette.dark400,
    muted: palette.dark400,
  },
  border: {
    subtle: palette.dark800,
    strong: palette.dark700,
    focus: palette.dark100,
  },
  trend: {
    up: palette.red400,
    down: palette.blue400,
    upBg: 'rgba(255, 99, 105, 0.1)',
    downBg: 'rgba(107, 155, 255, 0.1)',
  },
  action: {
    primary: palette.dark100,
    primaryText: palette.dark950,
  },
  focus: {
    ring: palette.dark100,
  },
  status: {
    danger: palette.red400,
    warning: palette.amber400,
  },
}
