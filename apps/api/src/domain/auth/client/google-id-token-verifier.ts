export const GOOGLE_ID_TOKEN_VERIFIER = Symbol('GOOGLE_ID_TOKEN_VERIFIER')

export const GOOGLE_JWKS_URI = 'https://www.googleapis.com/oauth2/v3/certs'

export type GoogleIdentity = {
  sub: string
  email: string | null
  emailVerified: boolean
  name: string | null
  nonce: string | null
}

export type GoogleIdTokenVerifier = {
  verify(credential: string): Promise<GoogleIdentity>
}
