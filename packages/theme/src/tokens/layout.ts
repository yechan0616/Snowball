export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  32: 128,
} as const

export const radius = { sm: 4, md: 8, lg: 12, full: 9999 } as const

export const size = { control: 44, content: 640, labelColumn: 140 } as const

export const breakpoint = { md: 768, lg: 1024 } as const

export const zIndex = { header: 10, stickyBar: 20, dialog: 30, toast: 40 } as const
