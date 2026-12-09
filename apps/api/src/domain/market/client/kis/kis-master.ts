import type { Exchange, SourceInstrument } from '../instrument-source'
import { fromKisSymbol } from './kis-symbol'

type KrExchange = Extract<Exchange, 'KOSPI' | 'KOSDAQ'>
type UsExchange = Extract<Exchange, 'NASDAQ' | 'NYSE' | 'AMEX'>

// Fixed-width tail after the name, without the line break (kis_kospi_code_mst.py uses 228/222 with it)
const KR_TAIL_LENGTH: Record<KrExchange, number> = { KOSPI: 227, KOSDAQ: 221 }

// ST stock, EF ETF, RT REIT, DR depositary receipt, FS foreign stock, IF infra fund, MF fund
const KR_GROUPS = new Set(['ST', 'EF', 'RT', 'DR', 'FS', 'IF', 'MF'])

// 2 stock, 3 ETP
const US_TYPES = new Set(['2', '3'])

const KR_SYMBOL = /^[0-9A-Z]{6}$/
const US_SYMBOL = /^[A-Z][A-Z0-9.-]{0,9}$/

const linesOf = (text: string) => text.split(/\r?\n/).filter((line) => line.length > 0)

export function parseKrMaster(text: string, exchange: KrExchange): SourceInstrument[] {
  const tail = KR_TAIL_LENGTH[exchange]

  return linesOf(text).flatMap((line) => {
    if (line.length <= tail) return []
    const head = line.slice(0, -tail)
    const group = line.slice(-tail, -tail + 2)
    const symbol = head.slice(0, 9).trim()
    const name = head.slice(21).trim()
    if (!KR_GROUPS.has(group) || !KR_SYMBOL.test(symbol) || !name) return []
    return [{ market: 'KR' as const, symbol, exchange, name, nameEn: null }]
  })
}

export function parseUsMaster(text: string, exchange: UsExchange): SourceInstrument[] {
  return linesOf(text).flatMap((line) => {
    const [, , , , rawSymbol = '', , nameKo = '', nameEn = '', type = ''] = line.split('\t')
    const symbol = fromKisSymbol(rawSymbol.trim())
    const english = nameEn.trim()
    const name = nameKo.trim() || english
    if (!US_TYPES.has(type) || !US_SYMBOL.test(symbol) || !name) return []
    return [{ market: 'US' as const, symbol, exchange, name, nameEn: english || null }]
  })
}
