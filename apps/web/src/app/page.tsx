import type { Metadata } from 'next'

import { calculatorMessages, parseCalculatorParams, toCalculatorSearch } from 'features/calculator'
import { getInstrument } from 'features/market/server'

import { CalculatorScreen } from './calculator-screen'

const OG_SIZE = { width: 1200, height: 630 }

export async function generateMetadata({ searchParams }: PageProps<'/'>): Promise<Metadata> {
  const input = parseCalculatorParams(await searchParams)
  const title = calculatorMessages.share.title(input.symbol)
  const search = toCalculatorSearch(input)
  const image = { url: search ? `/og?${search}` : '/og', ...OG_SIZE }

  return {
    title,
    openGraph: { title, images: [image] },
    twitter: { card: 'summary_large_image', title, images: [image.url] },
  }
}

export default async function CalculatorPage({ searchParams }: PageProps<'/'>) {
  const params = await searchParams
  const initial = parseCalculatorParams(params)
  const instrument = initial.symbol ? await getInstrument(initial.market, initial.symbol) : null

  return (
    <CalculatorScreen
      initial={initial}
      initialInstrument={instrument}
      openAdd={params.add === '1'}
    />
  )
}
