import { z } from 'zod'

import { compare, isDecimalString, trimDecimal } from '@snowball/calc'

import type { Clock } from 'global/time/clock'

import type { Exchange } from '../instrument-source'
import type { InstrumentRef, QuoteSource, SourceQuote } from '../quote-source'
import { KisError, type KisClient } from './kis-client'
import { toKisSymbol } from './kis-symbol'

const DOMESTIC = {
  path: '/uapi/domestic-stock/v1/quotations/inquire-price',
  trId: 'FHKST01010100',
}

const OVERSEAS = {
  path: '/uapi/overseas-price/v1/quotations/price',
  trId: 'HHDFS00000300',
}

const OVERSEAS_EXCHANGE: Partial<Record<Exchange, string>> = {
  NASDAQ: 'NAS',
  NYSE: 'NYS',
  AMEX: 'AMS',
}

const domesticSchema = z.object({ stck_prpr: z.string(), stck_sdpr: z.string() })

const overseasSchema = z.object({ last: z.string(), base: z.string() })

const toPrice = (value: string) => {
  const trimmed = value.trim()
  if (!isDecimalString(trimmed)) return null
  const price = trimDecimal(trimmed)
  return compare(price, '0') > 0 ? price : null
}

export class KisQuoteSource implements QuoteSource {
  readonly name = 'kis'

  constructor(
    private readonly client: KisClient,
    private readonly clock: Clock,
  ) {}

  async getQuote(instrument: InstrumentRef): Promise<SourceQuote> {
    if (instrument.market === 'KR') {
      const output = await this.client.get(DOMESTIC.path, DOMESTIC.trId, {
        FID_COND_MRKT_DIV_CODE: 'J',
        FID_INPUT_ISCD: instrument.symbol,
      })
      const parsed = domesticSchema.safeParse(output)
      if (!parsed.success) throw new KisError('Unexpected domestic quote')
      return this.toQuote(parsed.data.stck_prpr, parsed.data.stck_sdpr)
    }

    const exchange = OVERSEAS_EXCHANGE[instrument.exchange]
    if (!exchange) throw new KisError(`Unsupported exchange ${instrument.exchange}`)
    const output = await this.client.get(OVERSEAS.path, OVERSEAS.trId, {
      AUTH: '',
      EXCD: exchange,
      SYMB: toKisSymbol(instrument.symbol),
    })
    const parsed = overseasSchema.safeParse(output)
    if (!parsed.success) throw new KisError('Unexpected overseas quote')
    return this.toQuote(parsed.data.last, parsed.data.base)
  }

  private toQuote(price: string, previousClose: string): SourceQuote {
    const current = toPrice(price)
    if (!current) throw new KisError('Quote has no price')
    return { price: current, previousClose: toPrice(previousClose), asOf: this.clock.now() }
  }
}
