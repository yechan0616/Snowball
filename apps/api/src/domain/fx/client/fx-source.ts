export const FX_SOURCE = Symbol('FX_SOURCE')

export type SourceFx = {
  rate: string
  noticeDate: string
}

export type FxSource = {
  readonly name: 'koreaexim' | 'fake'
  getUsdKrw(): Promise<SourceFx>
}
