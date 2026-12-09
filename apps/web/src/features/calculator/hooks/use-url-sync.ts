'use client'

import { useEffect } from 'react'

import { toCalculatorSearch, type CalculatorInput } from 'features/calculator/lib/url-state'

const URL_SYNC_DELAY_MS = 300

export function useUrlSync(input: CalculatorInput) {
  const search = toCalculatorSearch(input)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = search ? `?${search}` : window.location.pathname
      if (`?${search}` === window.location.search) return
      window.history.replaceState(null, '', next)
    }, URL_SYNC_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [search])
}
