const NOT_DECIMAL = /[^\d.]/g

export function sanitizeDecimal(raw: string, scale: number) {
  const cleaned = raw.replace(NOT_DECIMAL, '')
  const [integer = '', ...rest] = cleaned.split('.')
  if (rest.length === 0) return integer
  const fraction = rest.join('').slice(0, scale)
  if (scale === 0) return integer
  return `${integer || '0'}.${fraction}`
}
