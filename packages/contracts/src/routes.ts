import type { Market } from './primitives.js'

const API = '/api/v1'

export const routes = {
  health: '/api/health',
  auth: {
    csrf: `${API}/auth/csrf`,
    googleNonce: `${API}/auth/google/nonce`,
    google: `${API}/auth/google`,
    dev: `${API}/auth/dev`,
    signOut: `${API}/auth/sign-out`,
  },
  me: `${API}/me`,
  instruments: {
    search: `${API}/instruments`,
    byKey: (market: Market, symbol: string) => `${API}/instruments/${market}/${symbol}`,
  },
  quotes: {
    byKey: (market: Market, symbol: string) => `${API}/quotes/${market}/${symbol}`,
  },
  fx: {
    usdKrw: `${API}/fx/usd-krw`,
    usdKrwRefresh: `${API}/fx/usd-krw/refresh`,
  },
  holdings: {
    list: `${API}/holdings`,
    summary: `${API}/holdings/summary`,
    byId: (id: string) => `${API}/holdings/${id}`,
  },
} as const
