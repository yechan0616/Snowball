const palette = {
  white: '#ffffff',
  gray50: '#f7f8fa',
  gray100: '#f0f1f4',
  gray200: '#e3e5ea',
  gray300: '#cfd3da',
  gray500: '#8b919c',
  gray600: '#6b7280',
  gray700: '#4b515b',
  gray800: '#2a2e35',
  gray850: '#1f2228',
  gray900: '#17191d',
  gray950: '#0f1013',
  ink: '#111214',
  red500: '#d6293a',
  red400: '#ff5a5f',
  blue500: '#2f6fe4',
  blue400: '#5b93ff',
  amber500: '#c27a00',
  amber400: '#f0a830',
}

export const lightColor = {
  bg: {
    base: palette.gray50,
    surface: palette.white,
    elevated: palette.white,
    subtle: palette.gray100,
  },
  text: {
    primary: palette.ink,
    secondary: palette.gray700,
    tertiary: palette.gray600,
  },
  border: {
    subtle: palette.gray200,
    strong: palette.gray300,
  },
  trend: {
    up: palette.red500,
    down: palette.blue500,
    upBg: 'rgba(214, 41, 58, 0.08)',
    downBg: 'rgba(47, 111, 228, 0.08)',
  },
  action: {
    primary: palette.ink,
    primaryText: palette.white,
  },
  focus: {
    ring: palette.gray700,
  },
  status: {
    danger: palette.red500,
    warning: palette.amber500,
  },
}

export type ColorTokens = typeof lightColor

export const darkColor: ColorTokens = {
  bg: {
    base: palette.gray950,
    surface: palette.gray900,
    elevated: palette.gray850,
    subtle: palette.gray800,
  },
  text: {
    primary: palette.gray50,
    secondary: palette.gray300,
    tertiary: palette.gray500,
  },
  border: {
    subtle: palette.gray800,
    strong: palette.gray700,
  },
  trend: {
    up: palette.red400,
    down: palette.blue400,
    upBg: 'rgba(255, 90, 95, 0.12)',
    downBg: 'rgba(91, 147, 255, 0.12)',
  },
  action: {
    primary: palette.gray50,
    primaryText: palette.ink,
  },
  focus: {
    ring: palette.gray300,
  },
  status: {
    danger: palette.red400,
    warning: palette.amber400,
  },
}
