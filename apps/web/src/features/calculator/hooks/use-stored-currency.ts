'use client'

import { useSyncExternalStore } from 'react'

import type { Currency } from '@snowball/calc'

const STORAGE_KEY = 'snowball.currency'

function read(): Currency | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored === 'KRW' || stored === 'USD' ? stored : null
  } catch {
    return null
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}

export function storeCurrency(currency: Currency) {
  try {
    window.localStorage.setItem(STORAGE_KEY, currency)
  } catch {
    // Storage can be unavailable in private mode
  }
}

export function useStoredCurrency() {
  return useSyncExternalStore(subscribe, read, () => null)
}
