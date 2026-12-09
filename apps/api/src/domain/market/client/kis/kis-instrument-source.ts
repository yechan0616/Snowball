import { unzipSync } from 'fflate'

import type { InstrumentSource, Market, SourceInstrument } from '../instrument-source'
import { parseKrMaster, parseUsMaster } from './kis-master'

export const KIS_MASTER_BASE_URL = 'https://new.real.download.dws.co.kr/common/master'

const DOWNLOAD_TIMEOUT_MS = 60_000

type MasterFile = { file: string; parse: (text: string) => SourceInstrument[] }

const MASTER_FILES: Record<Market, MasterFile[]> = {
  KR: [
    { file: 'kospi_code.mst', parse: (text) => parseKrMaster(text, 'KOSPI') },
    { file: 'kosdaq_code.mst', parse: (text) => parseKrMaster(text, 'KOSDAQ') },
  ],
  US: [
    { file: 'nasmst.cod', parse: (text) => parseUsMaster(text, 'NASDAQ') },
    { file: 'nysmst.cod', parse: (text) => parseUsMaster(text, 'NYSE') },
    { file: 'amsmst.cod', parse: (text) => parseUsMaster(text, 'AMEX') },
  ],
}

export type KisInstrumentSourceOptions = { fetch?: typeof fetch; baseUrl?: string }

export class KisInstrumentSource implements InstrumentSource {
  private readonly fetch: typeof fetch
  private readonly baseUrl: string

  constructor(options: KisInstrumentSourceOptions = {}) {
    this.fetch = options.fetch ?? fetch
    this.baseUrl = options.baseUrl ?? KIS_MASTER_BASE_URL
  }

  async fetchAll(market: Market) {
    const lists = await Promise.all(
      MASTER_FILES[market].map(async ({ file, parse }) => parse(await this.download(file))),
    )
    const bySymbol = new Map<string, SourceInstrument>()
    for (const item of lists.flat()) if (!bySymbol.has(item.symbol)) bySymbol.set(item.symbol, item)
    return [...bySymbol.values()]
  }

  private async download(file: string) {
    const res = await this.fetch(`${this.baseUrl}/${file}.zip`, {
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
    })
    if (!res.ok) throw new Error(`Master file ${file} download failed (HTTP ${res.status})`)

    const entries = unzipSync(new Uint8Array(await res.arrayBuffer()))
    const content = Object.entries(entries).find(([name]) => name.toLowerCase() === file)?.[1]
    if (!content) throw new Error(`Master file ${file} is missing from the archive`)
    return new TextDecoder('euc-kr').decode(content)
  }
}
