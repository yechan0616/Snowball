export const authKeys = {
  all: () => ['me'] as const,
  me: () => ['me', 'profile'] as const,
}
