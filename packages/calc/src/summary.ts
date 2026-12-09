import { ZERO, isDecimalString, type Decimal, type DecimalString } from './decimal.js'
import {
  evaluateRaw,
  ratioOf,
  roundAmounts,
  scaleRaw,
  type Position,
  type RawEvaluation,
} from './profit.js'
import type { Currency, Market } from './round.js'

export type Totals = {
  cost: DecimalString
  value: DecimalString
  profit: DecimalString
  profitRate: DecimalString | null
}

export type Summary = {
  KR: {
    cost: DecimalString
    value: DecimalString
    profit: DecimalString
    profitRate: DecimalString | null
    count: number
    missing: number
  }
  US: { usd: Totals; krw: Totals | null; count: number; missing: number }
  all: Totals | null
  missing: number
}

type Sum = { cost: Decimal; value: Decimal; profit: Decimal }

const EMPTY: Sum = { cost: ZERO, value: ZERO, profit: ZERO }

const add = (sum: Sum, raw: RawEvaluation): Sum => ({
  cost: sum.cost.plus(raw.cost),
  value: sum.value.plus(raw.value ?? ZERO),
  profit: sum.profit.plus(raw.profit ?? ZERO),
})

function toTotals(sum: Sum, currency: Currency): Totals {
  const { cost, value, profit } = roundAmounts(sum, currency)
  return {
    cost,
    value: value ?? '0',
    profit: profit ?? '0',
    profitRate: ratioOf(sum.profit, sum.cost),
  }
}

type MarketSum = { sum: Sum; count: number; missing: number }

function sumMarket(items: Position[], market: Market): MarketSum {
  return items
    .filter((item) => item.market === market)
    .reduce<MarketSum>(
      (acc, item) => {
        const raw = evaluateRaw(item)
        if (!raw || raw.value === null) return { ...acc, missing: acc.missing + 1 }
        return { sum: add(acc.sum, raw), count: acc.count + 1, missing: acc.missing }
      },
      { sum: EMPTY, count: 0, missing: 0 },
    )
}

export function summarize(items: Position[], fxRate?: DecimalString | null): Summary {
  const kr = sumMarket(items, 'KR')
  const us = sumMarket(items, 'US')
  const hasFx = isDecimalString(fxRate)
  const usInKrw = hasFx ? scaleRaw(us.sum, fxRate) : null
  const needsFx = us.count > 0

  const all = usInKrw ? add(kr.sum, usInKrw) : needsFx ? null : kr.sum

  return {
    KR: { ...toTotals(kr.sum, 'KRW'), count: kr.count, missing: kr.missing },
    US: {
      usd: toTotals(us.sum, 'USD'),
      krw: usInKrw && toTotals(add(EMPTY, usInKrw), 'KRW'),
      count: us.count,
      missing: us.missing,
    },
    all: all && toTotals(all, 'KRW'),
    missing: kr.missing + us.missing,
  }
}
