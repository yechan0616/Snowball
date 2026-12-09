export type Market = 'KR' | 'US'

export type Currency = 'KRW' | 'USD'

export const SCALE = {
  KRW: { amount: 0, price: 0, avgPrice: 2, requiredPrice: 0 },
  USD: { amount: 2, price: 4, avgPrice: 4, requiredPrice: 2 },
  quantity: 6,
  fxRate: 2,
  ratio: 6,
  percent: 2,
} as const

export const LIMITS = {
  KRW: { price: '100000000' },
  USD: { price: '1000000' },
  quantity: '1000000000',
  fxRate: { min: '100', max: '10000' },
  targetValue: '1000000000000000',
} as const

export const currencyOf = (market: Market): Currency => (market === 'KR' ? 'KRW' : 'USD')
