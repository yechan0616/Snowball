import type { Currency, Market } from '@snowball/calc'

export const calculatorMessages = {
  title: '주식 수익률 계산기',
  description: '평단가와 수량, 현재가를 넣으면 바로 계산해요.',
  market: { label: '시장', US: '미국', KR: '국내' } satisfies Record<Market | 'label', string>,
  field: {
    avgPrice: '평단가',
    quantity: '보유 수량',
    price: '현재가 / 희망가',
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
