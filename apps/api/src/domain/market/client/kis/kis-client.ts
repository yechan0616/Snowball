import { Logger } from '@nestjs/common'
import { z } from 'zod'

import type { Clock } from 'global/time/clock'

export const KIS_BASE_URL = 'https://openapi.koreainvestment.com:9443'

const REQUEST_TIMEOUT_MS = 5_000
const TOKEN_REFRESH_MARGIN_MS = 10 * 60_000
const TOKEN_EXPIRED = 'EGW00123'

const tokenSchema = z.object({
  access_token: z.string().min(1),
  access_token_token_expired: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/),
})

const envelopeSchema = z.object({
  rt_cd: z.string(),
  msg_cd: z.string().optional(),
  output: z.unknown().optional(),
})

const errorCodeSchema = z.union([
  z.object({ msg_cd: z.string() }).transform((body) => body.msg_cd),
  z.object({ error_code: z.string() }).transform((body) => body.error_code),
])

export class KisError extends Error {
  constructor(
    message: string,
    readonly code?: string,
  ) {
    super(code ? `${message} (${code})` : message)
    this.name = 'KisError'
  }
}

export type KisCredentials = { appKey: string; appSecret: string }

export type KisClientOptions = {
  fetch?: typeof fetch
  baseUrl?: string
  requestsPerSecond?: number
}

const parseKst = (value: string) => new Date(`${value.replace(' ', 'T')}+09:00`)

const readJson = async (res: Response): Promise<unknown> => res.json().catch(() => null)

export class KisClient {
  private readonly logger = new Logger(KisClient.name)
  private readonly fetch: typeof fetch
  private readonly baseUrl: string
  private readonly intervalMs: number
  private token: { value: string; expiresAt: number } | null = null
  private pendingToken: Promise<string> | null = null
  private nextSlotAt = 0

  constructor(
    private readonly credentials: KisCredentials,
    private readonly clock: Clock,
    options: KisClientOptions = {},
  ) {
    this.fetch = options.fetch ?? fetch
    this.baseUrl = options.baseUrl ?? KIS_BASE_URL
    this.intervalMs = 1_000 / (options.requestsPerSecond ?? 10)
  }

  async get(path: string, trId: string, params: Record<string, string>): Promise<unknown> {
    try {
      return await this.request(path, trId, params)
    } catch (error) {
      if (!(error instanceof KisError) || error.code !== TOKEN_EXPIRED) throw error
      this.token = null
      return this.request(path, trId, params)
    }
  }

  private async request(path: string, trId: string, params: Record<string, string>) {
    const token = await this.accessToken()
    await this.waitForSlot()

    const url = new URL(path, this.baseUrl)
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
    const res = await this.fetch(url, {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        authorization: `Bearer ${token}`,
        appkey: this.credentials.appKey,
        appsecret: this.credentials.appSecret,
        tr_id: trId,
        custtype: 'P',
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })

    const body = envelopeSchema.safeParse(await readJson(res))
    if (!body.success) throw new KisError(`Unexpected response for ${trId} (HTTP ${res.status})`)
    if (body.data.rt_cd !== '0') throw new KisError(`Request ${trId} failed`, body.data.msg_cd)
    return body.data.output
  }

  private async accessToken() {
    const margin = this.clock.now().getTime() + TOKEN_REFRESH_MARGIN_MS
    if (this.token && margin < this.token.expiresAt) return this.token.value
    this.pendingToken ??= this.issueToken().finally(() => {
      this.pendingToken = null
    })
    return this.pendingToken
  }

  private async issueToken() {
    const res = await this.fetch(new URL('/oauth2/tokenP', this.baseUrl), {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        grant_type: 'client_credentials',
        appkey: this.credentials.appKey,
        appsecret: this.credentials.appSecret,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    const body = await readJson(res)
    if (!res.ok) {
      const code = errorCodeSchema.safeParse(body)
      throw new KisError(`Token request failed (HTTP ${res.status})`, code.data)
    }

    const parsed = tokenSchema.safeParse(body)
    if (!parsed.success) throw new KisError('Unexpected token response')
    const expiresAt = parseKst(parsed.data.access_token_token_expired)
    this.token = { value: parsed.data.access_token, expiresAt: expiresAt.getTime() }
    this.logger.log(`Issued KIS access token (expires ${expiresAt.toISOString()})`)
    return this.token.value
  }

  // Spaces requests out so bursts (e.g. a holdings summary) stay under the per-second limit
  private async waitForSlot() {
    const now = Date.now()
    const slot = Math.max(now, this.nextSlotAt)
    this.nextSlotAt = slot + this.intervalMs
    if (slot > now) await new Promise((resolve) => setTimeout(resolve, slot - now))
  }
}
