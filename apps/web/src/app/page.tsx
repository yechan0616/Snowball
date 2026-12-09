import { parseCalculatorParams } from 'features/calculator'

import { CalculatorScreen } from './calculator-screen'

export default async function CalculatorPage({ searchParams }: PageProps<'/'>) {
  const initial = parseCalculatorParams(await searchParams)

  return <CalculatorScreen initial={initial} />
}
