import { Injectable } from '@nestjs/common'

import type { Nonce } from '@snowball/contracts'

import type { Executor } from 'global/db/db.module'
import { BusinessException } from 'global/error/business-exception'
import { Clock } from 'global/time/clock'

import { AuthError } from './auth.errors'
import { AuthRepository } from './auth.repository'
import { hashToken, randomToken } from './token'

export const NONCE_TTL_MS = 10 * 60 * 1000

@Injectable()
export class NonceService {
  constructor(
    private readonly repository: AuthRepository,
    private readonly clock: Clock,
  ) {}

  async issue(): Promise<Nonce> {
    const nonce = randomToken()
    const expiresAt = new Date(this.clock.now().getTime() + NONCE_TTL_MS)
    await this.repository.createNonce(hashToken(nonce), expiresAt)
    return { nonce, expiresAt: expiresAt.toISOString() }
  }

  async consume(nonce: string, tx: Executor) {
    const consumed = await this.repository.consumeNonce(hashToken(nonce), this.clock.now(), tx)
    if (!consumed) throw new BusinessException(AuthError.NONCE_INVALID)
  }
}
