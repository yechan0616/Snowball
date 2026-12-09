import 'server-only'

const read = (name: string, value: string | undefined) => {
  if (!value) throw new Error(`Missing environment variable: ${name}`)
  return value
}

export const serverEnv = {
  apiInternalUrl: read('API_INTERNAL_URL', process.env.API_INTERNAL_URL),
}
