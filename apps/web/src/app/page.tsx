import { parseCalculatorParams } from 'features/calculator'
import { getInstrument } from 'features/market/server'

import { CalculatorScreen } from './calculator-screen'

export default async function CalculatorPage({ searchParams }: PageProps<'/'>) {
  const initial = parseCalculatorParams(await searchParams)
  const instrument = initial.symbol ? await getInstrument(initial.market, initial.symbol) : null

  return <CalculatorScreen initial={initial} initialInstrument={instrument} />
}
