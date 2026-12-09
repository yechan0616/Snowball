import { createHash, randomBytes } from 'node:crypto'

const TOKEN_BYTES = 32
export const SESSION_TOKEN_PREFIX = 'sb_'

export const randomToken = () => randomBytes(TOKEN_BYTES).toString('base64url')

export const hashToken = (token: string) => createHash('sha256').update(token).digest()

export const newSessionToken = () => `${SESSION_TOKEN_PREFIX}${randomToken()}`
