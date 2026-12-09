# Snowball

A stock return calculator that also tracks the holdings you keep.

## About

Snowball shows your profit and return as soon as you enter an average cost, quantity, and current price, and works out the price you would need to reach a target value. Sign in to keep your holdings and see them valued together. It is a remake of [apwlq/StockYield](https://github.com/apwlq/StockYield), a single-page calculator whose exchange rate came from a scraping server; this version uses official market data APIs instead. The Next.js web app and the NestJS API live in one monorepo.

## Key Features

### Calculator

Search US and Korean stocks and see profit, return, and market value as you type, with KRW conversion for US stocks.

<!-- TODO: screenshot -->

### Price slider and target price

Drag the price from −50% to +100% of the current price, or enter a target value to get the price you would need.

<!-- TODO: screenshot -->

### Sharing

Share a link that carries your inputs, save the result as an image card, and get a link preview (OG) image.

<!-- TODO: screenshot -->

### Holdings

Add, edit, and remove holdings and see the total and per-market value, refreshed every 15 seconds. A result in the calculator can be added straight to your holdings.

<!-- TODO: screenshot -->

## Tech Stack

| Category    | Stack                                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| Monorepo    | pnpm 10, Turborepo, TypeScript 6, ESLint, Prettier                                                         |
| Web         | Next.js 16 (App Router), React 19, Emotion, TanStack Query 5, framer-motion                                |
| API         | NestJS 11, zod 4, big.js                                                                                   |
| Database    | PostgreSQL 18, Drizzle ORM                                                                                 |
| Market data | Korea Investment & Securities Open API (quotes, instrument master files), Korea Eximbank exchange rate API |
| Test & CI   | Vitest, Testcontainers, GitHub Actions                                                                     |
| Deployment  | <!-- TODO --> TODO                                                                                         |

## Architecture

The browser only calls `/api/v1` on the same origin; the web app never touches the database or the market data APIs, and API keys live only on the API server.
Quotes, instruments, and exchange rates sit behind source interfaces. Local development and tests run on fake sources, and responses carry a `source` so the screen can say when data is sample data.
Calculation rules (`@snowball/calc`) and the API contract (`@snowball/contracts`) are shared packages, so the web app's instant results and the API's holdings valuation use the same code.

## Technical Highlights

- **One place for the math** — Profit, return, KRW conversion, target price, and rounding exist only in `@snowball/calc`. The web app calls it on every keystroke and the API calls it to value holdings, so the two never disagree.
- **Money as strings** — Prices, quantities, amounts, and rates stay decimal strings end to end and are computed only with `big.js` inside calc. PostgreSQL `numeric` comes back as a string through Drizzle, so no `number` touches money.
- **Shared zod contract** — Routes, request and response shapes, and error codes are zod schemas in `@snowball/contracts`. The API validates requests with them, and the web app checks input against the same schemas to show per-field errors.
- **Market data behind interfaces** — KIS access tokens are reused until 10 minutes before expiry, with a single retry on an expired-token response and request spacing for the per-second limit. The exchange rate walks back up to 7 days on holidays and remembers past days to stay under the daily call limit.
- **Cache with stale fallback** — A small TTL cache merges concurrent requests for the same key. If a source fails, the last value is returned with `stale: true` for 10 minutes after it expires.
- **Cookie sessions** — Opaque session tokens in HttpOnly cookies (only a SHA-256 hash in the DB), passwords hashed with `scrypt`, double-submit CSRF plus a `Sec-Fetch-Site` check, and rate limits on sign-in, sign-up, and password changes.
- **Problem Details errors** — Every error is RFC 9457 Problem Details with a fixed `code`, and another user's holding returns 404.

## API Overview

All endpoints are under `/api/v1`. Instruments, quotes, and exchange rates are public; everything else needs a session cookie.

| Method               | Endpoint                                           | Description                                    |
| -------------------- | -------------------------------------------------- | ---------------------------------------------- |
| POST                 | `/auth/sign-up`, `/auth/sign-in`, `/auth/sign-out` | Create an account, sign in, sign out           |
| GET · PATCH · DELETE | `/me`                                              | Profile, change name, delete account           |
| PATCH                | `/me/password`                                     | Change password (signs out other devices)      |
| GET                  | `/instruments`                                     | Search US and Korean instruments               |
| GET                  | `/instruments/{market}/{symbol}`                   | One instrument                                 |
| GET                  | `/quotes/{market}/{symbol}`                        | Current price and previous close               |
| GET                  | `/fx/usd-krw`                                      | USD/KRW base rate                              |
| POST                 | `/fx/usd-krw/refresh`                              | Refresh the rate (once every 10 minutes)       |
| GET · POST           | `/holdings`                                        | List / add holdings                            |
| PATCH · DELETE       | `/holdings/{id}`                                   | Edit / remove a holding                        |
| GET                  | `/holdings/summary`                                | Holdings valued at current prices, with totals |

## Project Structure

```text
apps/
├── web/          Next.js — app (routes) / features / shared
└── api/          NestJS — domain (market, fx, auth, user, holding) / global
packages/
├── calc/         Calculation, rounding, display formats (big.js)
├── contracts/    Routes, request/response schemas, error codes (zod)
├── theme/        Design tokens, light/dark CSS variables
├── eslint-config/
└── typescript-config/
deploy/           Docker Compose for local PostgreSQL
```

## Getting Started

pnpm 10 and Docker are required. pnpm downloads the matching Node version (`devEngines`).

```bash
pnpm install
cp apps/api/.env.example apps/api/.env.local
cp apps/web/.env.example apps/web/.env.local
pnpm db:up                                # local PostgreSQL on port 5434
pnpm --filter @snowball/api db:migrate
pnpm --filter @snowball/api db:seed       # optional: demo@snowball.dev / snowball-demo
pnpm dev                                  # web :3000, api :4000
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test
```

- The defaults use fake sources, so no API keys are needed.
- For real data, set `QUOTE_SOURCE=kis`, `INSTRUMENT_SOURCE=kis`, `FX_SOURCE=koreaexim` and the keys in `apps/api/.env.local`. Instrument master files need no key; run `pnpm --filter @snowball/api instruments:sync` to load them right away.

> Results are arithmetic on your inputs, not investment advice.

## License

[MIT](LICENSE)
