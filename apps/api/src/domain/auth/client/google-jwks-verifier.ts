import { errors, jwtVerify, type JWTVerifyGetKey } from 'jose'

import { BusinessException } from 'global/error/business-exception'
import type { Clock } from 'global/time/clock'

import { AuthError } from '../auth.errors'
import type { GoogleIdTokenVerifier } from './google-id-token-verifier'

const ISSUERS = ['https://accounts.google.com', 'accounts.google.com']

const asString = (value: unknown) => (typeof value === 'string' && value ? value : null)

const isUnavailable = (error: unknown) =>
  !(error instanceof errors.JOSEError) || error instanceof errors.JWKSTimeout

export class GoogleJwksVerifier implements GoogleIdTokenVerifier {
  constructor(
    private readonly keys: JWTVerifyGetKey,
    private readonly clientIds: string[],
    private readonly clock: Clock,
  ) {}

  async verify(credential: string) {
    try {
      const { payload } = await jwtVerify(credential, this.keys, {
        issuer: ISSUERS,
        audience: this.clientIds,
        algorithms: ['RS256'],
        currentDate: this.clock.now(),
      })
      const sub = asString(payload.sub)
      if (!sub) throw new BusinessException(AuthError.GOOGLE_TOKEN_INVALID)
      return {
        sub,
        email: asString(payload.email),
        emailVerified: payload.email_verified === true,
        name: asString(payload.name),
        nonce: asString(payload.nonce),
      }
    } catch (error) {
      if (error instanceof BusinessException) throw error
      if (isUnavailable(error)) throw new BusinessException(AuthError.GOOGLE_UNAVAILABLE)
      throw new BusinessException(AuthError.GOOGLE_TOKEN_INVALID)
    }
  }
}
