import type { Currency, Market } from '@snowball/calc'

export const calculatorMessages = {
  title: '주식 수익률 계산기',
  description: '평단가와 수량, 현재가를 넣으면 바로 계산해요.',
  market: { label: '시장', US: '미국', KR: '국내' } satisfies Record<Market | 'label', string>,
  field: {
    avgPrice: '평단가',
    quantity: '보유 수량',
    price: '현재가 / 희망가',
    currentPrice: '현재가',
    hopePrice: '희망가',
  },
  useQuotePrice: '현재가로 되돌리기',
  slider: {
    label: '희망가 조절',
    hint: (reference: string) => `${reference} 기준 −50% ~ +100%`,
  },
  target: {
    open: '목표 평가금으로 필요 주가 계산',
    close: '닫기',
    label: '목표 평가금',
    required: '필요 주가',
    rise: (percent: string) => `지금보다 ${percent} 올라야 해요.`,
    reached: '이미 목표를 넘었어요.',
    needQuantity: '보유 수량을 넣으면 필요 주가를 계산해요.',
  },
  placeholder: {
    US: { avgPrice: '195.00', price: '202.00' },
    KR: { avgPrice: '72,500', price: '75,000' },
    quantity: '10',
  },
  unit: { KRW: '원', USD: '$', quantity: '주' },
  result: {
    title: '계산 결과',
    profit: '평가손익',
    profitRate: '수익률',
    cost: '투자 원금',
    value: '평가금',
    empty: '평단가·수량·현재가를 넣으면 바로 계산돼요.',
    krwNote: '원화 금액은 현재 환율로 환산한 값이에요.',
    needFx: '환율을 넣으면 원화로 볼 수 있어요.',
  },
  currency: { label: '표시 통화', KRW: '원화로 보기', USD: '달러로 보기' } satisfies Record<
    Currency | 'label',
    string
  >,
  reset: '초기화',
  share: {
    link: '링크 공유',
    copied: '링크를 복사했어요.',
    copyFailed: '링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.',
    title: (symbol: string | null) => (symbol ? `${symbol} 수익률 계산` : '주식 수익률 계산'),
    save: '이미지 저장',
    saving: '만드는 중',
    saved: '이미지를 저장했어요.',
    saveFailed: '이미지를 만들지 못했어요.',
  },
  card: {
    noSymbol: '종목 미지정',
    avgToPrice: '평단가 → 가격',
    quantity: '수량',
    fxRate: '환율',
    madeAt: (date: string) => `${date} 계산`,
    disclaimer: '입력한 값으로 계산한 결과이며 투자 권유가 아니에요.',
  },
  issue: {
    too_big: '너무 큰 값이에요.',
    too_small: '0보다 큰 값을 넣어 주세요.',
    too_many_decimals: '소수 자리가 너무 많아요.',
    invalid_decimal: '숫자만 넣어 주세요.',
    fxRange: '환율은 100원에서 10,000원 사이로 넣어 주세요.',
  },
} as const

type Issue = 'too_big' | 'too_small' | 'too_many_decimals' | 'invalid_decimal'

const isTyping = (value: string) => value.endsWith('.')

export function issueMessage(value: string, issues: string[]) {
  if (!value || isTyping(value)) return null
  const [first] = issues as Issue[]
  return first ? calculatorMessages.issue[first] : null
}
