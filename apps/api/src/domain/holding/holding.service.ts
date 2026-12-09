import { Injectable } from '@nestjs/common'
import { Inject } from '@nestjs/common'

import { evaluate, summarize, trimDecimal } from '@snowball/calc'
import {
  HOLDING_RULES,
  marketPriceIssues,
  type CreateHolding,
  type Holding,
  type HoldingSummary,
  type Instrument,
  type Quote,
  type UpdateHolding,
} from '@snowball/contracts'

import { FxService } from 'domain/fx/fx.service'
import { MarketService } from 'domain/market/market.service'
import { DB, type Database } from 'global/db/db.module'
import { BusinessException, InvalidInputException } from 'global/error/business-exception'
import { Clock } from 'global/time/clock'

import { HoldingError } from './holding.errors'
import { HoldingRepository } from './holding.repository'
import type { HoldingRow } from './holding.schema'

export const toHoldingResponse = (row: HoldingRow): Holding => ({
  id: row.id,
  market: row.market,
  symbol: row.symbol,
  avgPrice: trimDecimal(row.avgPrice),
  quantity: trimDecimal(row.quantity),
  memo: row.memo,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
})

const keyOf = ({ market, symbol }: { market: string; symbol: string }) => `${market}:${symbol}`

@Injectable()
export class HoldingService {
  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly repository: HoldingRepository,
    private readonly market: MarketService,
    private readonly fx: FxService,
    private readonly clock: Clock,
  ) {}

  async list(userId: string) {
    const rows = await this.repository.listByUser(userId)
    return rows.map(toHoldingResponse)
  }

  async create(userId: string, body: CreateHolding) {
    await this.market.getInstrument(body.market, body.symbol)
    const row = await this.db.transaction(async (tx) => {
      if ((await this.repository.countByUser(userId, tx)) >= HOLDING_RULES.maxCount) {
        throw new BusinessException(HoldingError.LIMIT_REACHED)
      }
      return this.repository.create({ userId, ...body }, tx)
    })
    if (!row) throw new BusinessException(HoldingError.DUPLICATE)
    return toHoldingResponse(row)
  }

  async update(userId: string, id: string, patch: UpdateHolding) {
    const current = await this.repository.findOwned(id, userId)
    if (!current) throw new BusinessException(HoldingError.NOT_FOUND)
    if (patch.avgPrice !== undefined) {
      const issues = marketPriceIssues(current.market, 'avgPrice', patch.avgPrice)
      if (issues.length > 0) {
        throw new InvalidInputException(issues.map((reason) => ({ field: 'avgPrice', reason })))
      }
    }
    const row = await this.repository.updateOwned(id, userId, patch)
    if (!row) throw new BusinessException(HoldingError.NOT_FOUND)
    return toHoldingResponse(row)
  }

  async delete(userId: string, id: string) {
    if (!(await this.repository.deleteOwned(id, userId))) {
      throw new BusinessException(HoldingError.NOT_FOUND)
    }
  }

  async summary(userId: string): Promise<HoldingSummary> {
    const rows = await this.repository.listByUser(userId)
    const instruments = new Map(
      (await this.market.findInstruments(rows)).map((instrument) => [
        keyOf(instrument),
        instrument,
      ]),
    )
    const hasUs = rows.some((row) => row.market === 'US')
    const [quotes, fx] = await Promise.all([
      Promise.all(rows.map((row) => this.quoteOrNull(instruments.get(keyOf(row))))),
      hasUs ? this.fx.getUsdKrw().catch(this.nullOnBusinessError) : Promise.resolve(null),
    ])
    const fxRate = fx?.rate ?? null

    const items = rows.flatMap((row, index) => {
      const instrument = instruments.get(keyOf(row))
      if (!instrument) return []
      const holding = toHoldingResponse(row)
      const quote = quotes[index] ?? null
      const evaluation = evaluate({ ...holding, price: quote?.price ?? null, fxRate })
      return [{ holding, instrument, quote, evaluation }]
    })
    const totals = summarize(
      items.map(({ holding, quote }) => ({ ...holding, price: quote?.price ?? null })),
      fxRate,
    )

    return {
      items,
      totals,
      fx,
      missingQuotes: items.filter((item) => item.quote === null).length,
      asOf: this.clock.now().toISOString(),
    }
  }

  private async quoteOrNull(instrument: Instrument | undefined): Promise<Quote | null> {
    if (!instrument) return null
    return this.market.getQuoteFor(instrument).catch(this.nullOnBusinessError)
  }

  private readonly nullOnBusinessError = (error: unknown) => {
    if (error instanceof BusinessException) return null
    throw error
  }
}
