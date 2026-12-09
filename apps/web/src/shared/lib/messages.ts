import type { ErrorCode } from '@snowball/contracts'

export const messages = {
  brand: 'Snowball',
  nav: { calculator: '계산기', portfolio: '보유 종목', signIn: '로그인' },
  footer: {
    disclaimer: '계산 결과는 입력한 값으로 계산한 것이며 투자 권유가 아니에요.',
    original: '원본: StockYield',
  },
  notFound: '페이지를 찾을 수 없어요.',
  loading: '불러오는 중이에요.',
  passwordToggle: { show: '보기', hide: '숨기기' },
  portfolioComing: '보유 종목 화면을 준비하고 있어요.',
  error: '문제가 생겼어요. 잠시 뒤에 다시 시도해 주세요.',
  retry: '다시 시도',
  home: '계산기로 가기',
  problem: {
    INVALID_INPUT: '입력한 값을 확인해 주세요.',
    UNAUTHORIZED: '로그인이 필요해요.',
    RATE_LIMITED: '요청이 많아요. 잠시 뒤에 다시 시도해 주세요.',
  } satisfies Partial<Record<ErrorCode, string>>,
} as const

export const problemMessage = (code: string) =>
  (messages.problem as Record<string, string>)[code] ?? messages.error
