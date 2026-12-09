import { existsSync } from 'node:fs'

const LOCAL_ENV_FILE = '.env.local'

export function loadLocalEnvFile() {
  if (process.env.NODE_ENV === 'production') return
  if (existsSync(LOCAL_ENV_FILE)) process.loadEnvFile(LOCAL_ENV_FILE)
}
