// KIS writes share classes with a slash (BRK/B); we store the dotted form so it fits URL paths
export const fromKisSymbol = (symbol: string) => symbol.replaceAll('/', '.')

export const toKisSymbol = (symbol: string) => symbol.replaceAll('.', '/')
