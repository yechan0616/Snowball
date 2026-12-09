import type { Quote } from '@snowball/contracts'

const SOURCE_NAME: Record<Quote['source'], string> = {
  kis: '한국투자증권',
  fake: '예시 데이터',
}

const timeFormat = new Intl.DateTimeFormat('ko-KR', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export const marketMessages = {
  search: {
    label: '종목',
    placeholder: { US: '티커나 이름 (예: AAPL)', KR: '종목명이나 코드 (예: 삼성전자)' },
    loading: '찾는 중이에요.',
    empty: '맞는 종목이 없어요.',
    failed: '종목을 찾지 못했어요. 잠시 뒤에 다시 시도해 주세요.',
    change: '바꾸기',
    clear: '종목 지우기',
    optional: '선택',
  },
  quote: {
    loading: '시세를 불러오는 중이에요.',
    failed: '시세를 불러오지 못했어요. 현재가를 직접 넣어 주세요.',
    stale: '시세가 지연되고 있어요.',
    source: (quote: Quote) =>
      `${timeFormat.format(new Date(quote.asOf))} 기준 · 시세 제공: ${SOURCE_NAME[quote.source]}`,
    delayed: '지연될 수 있어요',
  },
} as const
