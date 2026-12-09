import { LIMITS, SCALE, currencyOf, type Currency, type Market } from '@snowball/calc'
import { decimalIssues, marketPriceIssues, symbolIssues } from '@snowball/contracts'

export type CalculatorInput = {
  market: Market
  symbol: string | null
  avgPrice: string
  quantity: string
  price: string
  fxRate: string | null
  targetValue: string
  currency: Currency | null
}

type RawParams = Record<string, string | string[] | undefined> | URLSearchParams

const PARAM = {
  market: 'm',
  symbol: 's',
  avgPrice: 'avg',
  quantity: 'qty',
  price: 'p',
  fxRate: 'fx',
  targetValue: 't',
  currency: 'cur',
} as const

const MARKET_PARAM: Record<string, Market> = { us: 'US', kr: 'KR' }
const CURRENCY_PARAM: Record<string, Currency> = { usd: 'USD', krw: 'KRW' }

const read = (params: RawParams, key: string) => {
  const value = params instanceof URLSearchParams ? params.get(key) : params[key]
  const first = Array.isArray(value) ? value[0] : value
  return first ?? ''
}

const keepIf = (value: string, issues: string[]) => (value && issues.length === 0 ? value : '')

export const quantityIssues = (value: string) =>
  decimalIssues(value, { scale: SCALE.quantity, max: LIMITS.quantity })

export const fxRateIssues = (value: string) =>
  decimalIssues(value, { scale: SCALE.fxRate, min: LIMITS.fxRate.min, max: LIMITS.fxRate.max })

export const targetValueIssues = (value: string, currency: Currency) =>
  decimalIssues(value, { scale: SCALE[currency].amount, max: LIMITS.targetValue })

export function parseCalculatorParams(params: RawParams): CalculatorInput {
  const market = MARKET_PARAM[read(params, PARAM.market)] ?? 'US'
  const symbol = read(params, PARAM.symbol)
  const avgPrice = read(params, PARAM.avgPrice)
  const price = read(params, PARAM.price)
  const quantity = read(params, PARAM.quantity)
  const fxRate = read(params, PARAM.fxRate)
  const currency = market === 'US' ? (CURRENCY_PARAM[read(params, PARAM.currency)] ?? null) : null
  const targetValue = read(params, PARAM.targetValue)
  const targetCurrency = currency ?? currencyOf(market)

  return {
    market,
    symbol: keepIf(symbol, symbolIssues(market, symbol)) || null,
    avgPrice: keepIf(avgPrice, marketPriceIssues(market, 'avgPrice', avgPrice)),
    quantity: keepIf(quantity, quantityIssues(quantity)),
    price: keepIf(price, marketPriceIssues(market, 'price', price)),
    fxRate: market === 'US' ? keepIf(fxRate, fxRateIssues(fxRate)) || null : null,
    targetValue: keepIf(targetValue, targetValueIssues(targetValue, targetCurrency)),
    currency,
  }
}

export function toCalculatorSearch(input: CalculatorInput) {
  const params = new URLSearchParams()
  const set = (key: string, value: string | null) => {
    if (value) params.set(key, value)
  }
  const valid = parseCalculatorParams({
    m: input.market.toLowerCase(),
    s: input.symbol ?? '',
    avg: input.avgPrice,
    qty: input.quantity,
    p: input.price,
    fx: input.fxRate ?? '',
    t: input.targetValue,
    cur: input.currency?.toLowerCase() ?? '',
  })

  set(PARAM.market, valid.market.toLowerCase())
  set(PARAM.symbol, valid.symbol)
  set(PARAM.avgPrice, valid.avgPrice)
  set(PARAM.quantity, valid.quantity)
  set(PARAM.price, valid.price)
  set(PARAM.fxRate, valid.fxRate)
  set(PARAM.targetValue, valid.targetValue)
  set(PARAM.currency, valid.currency?.toLowerCase() ?? null)
  return params.toString()
}
