import type { UsdKrw } from '@snowball/contracts'

const SOURCE_NAME: Record<UsdKrw['source'], string> = {
  koreaexim: '한국수출입은행',
  fake: '예시 데이터',
}

export const fxMessages = {
  label: '환율',
  unit: '원',
  placeholder: '1,380.50',
  notice: (fx: UsdKrw) => `${fx.noticeDate} 고시 매매기준율 · ${SOURCE_NAME[fx.source]}`,
  stale: '환율을 새로 받지 못해 이전 값을 보여 주고 있어요.',
  loading: '환율을 불러오는 중이에요.',
  failed: '환율을 불러오지 못했어요. 직접 넣어 주세요.',
  manual: '직접 입력한 환율이에요.',
  useAuto: '자동 값으로',
  refresh: '새로고침',
  refreshing: '받는 중',
  tooSoon: (seconds: number) => `${Math.ceil(seconds / 60)}분 뒤에 다시 받을 수 있어요.`,
} as const
