import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'

import { lightColor } from '@snowball/theme'

import {
  buildShareSummary,
  calculatorMessages,
  loadKoreanFont,
  parseCalculatorParams,
} from 'features/calculator/server'
import { messages } from 'shared/lib/messages'

const SIZE = { width: 1200, height: 630 }
const CACHE_SECONDS = 86_400

export async function GET(request: NextRequest) {
  const input = parseCalculatorParams(request.nextUrl.searchParams)
  const summary = buildShareSummary({
    ...input,
    name: null,
    price: input.price,
    currency: input.currency ?? (input.fxRate ? 'KRW' : 'USD'),
  })

  const title = summary?.symbol ?? calculatorMessages.title
  const lines = summary
    ? [summary.profit, summary.profitRate, `${summary.avgPrice} → ${summary.price}`]
    : [calculatorMessages.description]
  const labels = [calculatorMessages.result.profit, calculatorMessages.result.profitRate]
  const font = await loadKoreanFont([title, ...lines, ...labels, messages.brand].join(''))
  const color =
    summary && summary.trend !== 'flat' ? lightColor.trend[summary.trend] : lightColor.text.primary

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: 72,
        background: lightColor.bg.surface,
        color: lightColor.text.primary,
        fontFamily: font ? 'Noto Sans KR' : 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', fontSize: 48, color: lightColor.text.secondary }}>{title}</div>
      {summary ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', fontSize: 32, color: lightColor.text.secondary }}>
            {calculatorMessages.result.profit}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 32 }}>
            <div style={{ display: 'flex', fontSize: 120, color }}>{summary.profit}</div>
            <div style={{ display: 'flex', fontSize: 64, color }}>{summary.profitRate}</div>
          </div>
          <div style={{ display: 'flex', fontSize: 36, color: lightColor.text.tertiary }}>
            {`${summary.avgPrice} → ${summary.price}`}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', fontSize: 56 }}>{calculatorMessages.description}</div>
      )}
      <div style={{ display: 'flex', fontSize: 40 }}>{messages.brand}</div>
    </div>,
    {
      ...SIZE,
      fonts: font ? [{ name: 'Noto Sans KR', data: font, weight: 600, style: 'normal' }] : [],
      headers: { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` },
    },
  )
}
