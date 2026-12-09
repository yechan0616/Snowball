import {
  evaluate,
  formatMoney,
  formatPercent,
  formatPrice,
  formatQuantity,
  formatRate,
  type Currency,
  type Market,
} from '@snowball/calc'

export type ShareInput = {
  market: Market
  symbol: string | null
  name: string | null
  avgPrice: string
  quantity: string
  price: string
  fxRate: string | null
  currency: Currency
}

export type Trend = 'up' | 'down' | 'flat'

export type ShareSummary = {
  symbol: string | null
  name: string | null
  profit: string
  profitRate: string
  trend: Trend
  cost: string
  value: string
  avgPrice: string
  price: string
  quantity: string
  fxRate: string | null
  isConverted: boolean
}

const trendOf = (profit: string): Trend => {
  if (/^-?0(\.0+)?$/.test(profit)) return 'flat'
  return profit.startsWith('-') ? 'down' : 'up'
}

export function buildShareSummary(input: ShareInput): ShareSummary | null {
  const evaluation = evaluate({ ...input, fxRate: input.market === 'US' ? input.fxRate : null })
  if (!evaluation || evaluation.profit === null || evaluation.value === null) return null

  const krw = input.currency === 'KRW' ? evaluation.krw : null
  const amounts = krw ?? evaluation
  const currency: Currency = krw ? 'KRW' : evaluation.currency
  const profit = amounts.profit ?? '0'

  return {
    symbol: input.symbol,
    name: input.name,
    profit: formatMoney(profit, currency, { signed: true }),
    profitRate: evaluation.profitRate === null ? '-' : formatPercent(evaluation.profitRate),
    trend: trendOf(profit),
    cost: formatMoney(amounts.cost, currency),
    value: formatMoney(amounts.value ?? '0', currency),
    avgPrice: formatPrice(input.avgPrice, input.market),
    price: formatPrice(input.price, input.market),
    quantity: formatQuantity(input.quantity),
    fxRate: krw && input.fxRate ? formatRate(input.fxRate) : null,
    isConverted: Boolean(krw),
  }
}
