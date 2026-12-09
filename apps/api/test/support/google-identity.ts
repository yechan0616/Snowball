import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWTPayload } from 'jose'

import type { Clock } from 'global/time/clock'

export const TEST_GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com'
const KEY_ID = 'test-key'
const ISSUER = 'https://accounts.google.com'
const TOKEN_TTL_SECONDS = 3600

type TokenOptions = {
  sub?: string
  nonce?: string
  email?: string
  emailVerified?: boolean
  name?: string
  audience?: string
  issuer?: string
  expiresInSeconds?: number
  keyId?: string
}

export async function createGoogleIdentity(clock: Clock) {
  const { publicKey, privateKey } = await generateKeyPair('RS256')
  const other = await generateKeyPair('RS256')
  const jwk = { ...(await exportJWK(publicKey)), kid: KEY_ID, alg: 'RS256', use: 'sig' }
  const keys = createLocalJWKSet({ keys: [jwk] })

  const sign = async (options: TokenOptions = {}, signWithOtherKey = false) => {
    const now = Math.floor(clock.now().getTime() / 1000)
    const claims: JWTPayload = {
      nonce: options.nonce,
      email: options.email,
      email_verified: options.emailVerified,
      name: options.name,
    }
    return new SignJWT(claims)
      .setProtectedHeader({ alg: 'RS256', kid: options.keyId ?? KEY_ID })
      .setIssuer(options.issuer ?? ISSUER)
      .setAudience(options.audience ?? TEST_GOOGLE_CLIENT_ID)
      .setSubject(options.sub ?? 'google-sub-1')
      .setIssuedAt(now)
      .setExpirationTime(now + (options.expiresInSeconds ?? TOKEN_TTL_SECONDS))
      .sign(signWithOtherKey ? other.privateKey : privateKey)
  }

  return { keys, sign }
}
