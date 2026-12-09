export const holdingKeys = {
  all: () => ['me', 'holdings'] as const,
  summary: () => ['me', 'holdings', 'summary'] as const,
  list: () => ['me', 'holdings', 'list'] as const,
}
