[English](#english) | [한국어](#korean)

<a id="english"></a>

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

<br />

<a id="korean"></a>

# Snowball

수익률 계산과 보유 종목 평가를 한곳에서 하는 주식 계산기입니다.

## 소개

평단가·수량·현재가를 넣으면 평가손익과 수익률을 바로 보여 주고, 목표 금액까지 주가가 얼마여야 하는지 계산합니다. 로그인하면 보유 종목을 저장해 한 번에 평가할 수 있습니다. 환율을 웹 페이지 스크래핑으로 받던 HTML 한 장짜리 계산기 [apwlq/StockYield](https://github.com/apwlq/StockYield)를 공식 시세 API 구조로 다시 만들었습니다. Next.js 웹과 NestJS API를 모노레포 하나에 둡니다.

## 주요 기능

### 계산기

미국·국내 종목을 검색해 평가손익·수익률·평가금을 입력 즉시 계산하고, 미국 종목은 원화로 환산합니다.

<!-- TODO: 스크린샷 -->

### 희망가 슬라이더 · 필요 주가

현재가 −50% ~ +100%를 움직여 결과를 보거나, 목표 평가금을 넣어 필요한 주가를 구합니다.

<!-- TODO: 스크린샷 -->

### 공유

입력값이 담긴 링크 공유, 결과 카드 이미지 저장, 링크 미리보기(OG) 이미지를 지원합니다.

<!-- TODO: 스크린샷 -->

### 보유 종목

종목을 추가·수정·삭제하고 총 평가금과 시장별 합계를 15초마다 갱신해 봅니다. 계산기 결과를 바로 담을 수도 있습니다.

<!-- TODO: 스크린샷 -->

## 기술 스택

| 분류      | 기술                                                                        |
| --------- | --------------------------------------------------------------------------- |
| Monorepo  | pnpm 10, Turborepo, TypeScript 6, ESLint, Prettier                          |
| Web       | Next.js 16 (App Router), React 19, Emotion, TanStack Query 5, framer-motion |
| API       | NestJS 11, zod 4, big.js                                                    |
| Database  | PostgreSQL 18, Drizzle ORM                                                  |
| 시세·환율 | 한국투자증권 Open API(시세, 종목 마스터 파일), 한국수출입은행 환율 API      |
| Test & CI | Vitest, Testcontainers, GitHub Actions                                      |
| 배포      | <!-- TODO --> TODO                                                          |

## 아키텍처

브라우저는 같은 출처의 `/api/v1`만 부릅니다. 웹은 DB와 시세 API를 모르고, API 키는 API 서버에만 있습니다.
시세·종목·환율은 소스 인터페이스 뒤에 있어 로컬 개발과 테스트는 가짜 소스로 돌고, 응답의 `source`로 화면에 예시 데이터인지 밝힙니다.
계산 규칙(`@snowball/calc`)과 API 계약(`@snowball/contracts`)은 공유 패키지라서, 웹의 즉시 계산과 API의 보유 종목 평가가 같은 코드를 씁니다.

## 기술적 특징

- **계산은 한 곳에서** — 수익금·수익률·원화 환산·필요 주가·반올림은 `@snowball/calc`에만 있습니다. 웹은 입력할 때마다, API는 보유 종목을 평가할 때 같은 함수를 불러 두 값이 어긋나지 않습니다.
- **돈은 문자열로** — 가격·수량·금액·환율은 끝까지 소수 문자열로 다루고 calc 안에서만 `big.js`로 계산합니다. PostgreSQL `numeric`도 Drizzle에서 문자열로 받아 `number`가 돈에 닿지 않습니다.
- **zod 계약 공유** — 경로, 요청·응답 모양, 에러 코드는 `@snowball/contracts`의 zod 스키마입니다. API는 이 스키마로 요청을 검증하고, 웹은 같은 스키마로 입력을 검사해 칸별 오류를 보여 줍니다.
- **인터페이스 뒤의 시세 소스** — KIS 접근 토큰은 만료 10분 전까지 재사용하고, 토큰 만료 응답에는 한 번만 재시도하며, 초당 제한에 맞춰 요청 간격을 둡니다. 환율은 휴일이면 최대 7일 전까지 거슬러 찾고, 지난 날짜는 기억해 하루 호출 제한을 아낍니다.
- **지연 값으로 버티는 캐시** — 작은 TTL 캐시가 같은 키의 동시 요청을 하나로 합칩니다. 소스가 실패하면 만료 후 10분까지 이전 값을 `stale: true`로 돌려줍니다.
- **쿠키 세션** — HttpOnly 쿠키의 불투명 세션 토큰(DB에는 SHA-256만), `scrypt` 비밀번호 해시, CSRF 이중 제출 토큰과 `Sec-Fetch-Site` 확인, 로그인·가입·비밀번호 변경 요청 제한을 둡니다.
- **Problem Details 오류** — 모든 오류는 고정된 `code`를 가진 RFC 9457 Problem Details이고, 다른 사용자의 보유 종목은 404로 답합니다.

## API 개요

모든 API는 `/api/v1` 아래입니다. 종목·시세·환율은 로그인 없이, 나머지는 세션 쿠키가 필요합니다.

| Method               | Endpoint                                           | 설명                               |
| -------------------- | -------------------------------------------------- | ---------------------------------- |
| POST                 | `/auth/sign-up`, `/auth/sign-in`, `/auth/sign-out` | 회원가입, 로그인, 로그아웃         |
| GET · PATCH · DELETE | `/me`                                              | 내 정보, 이름 변경, 탈퇴           |
| PATCH                | `/me/password`                                     | 비밀번호 변경 (다른 기기 로그아웃) |
| GET                  | `/instruments`                                     | 미국·국내 종목 검색                |
| GET                  | `/instruments/{market}/{symbol}`                   | 종목 하나                          |
| GET                  | `/quotes/{market}/{symbol}`                        | 현재가와 전일 종가                 |
| GET                  | `/fx/usd-krw`                                      | USD/KRW 매매기준율                 |
| POST                 | `/fx/usd-krw/refresh`                              | 환율 새로고침 (10분에 한 번)       |
| GET · POST           | `/holdings`                                        | 보유 종목 목록 / 추가              |
| PATCH · DELETE       | `/holdings/{id}`                                   | 보유 종목 수정 / 삭제              |
| GET                  | `/holdings/summary`                                | 현재가로 평가한 보유 종목과 합계   |

## 프로젝트 구조

```text
apps/
├── web/          Next.js — app(라우트) / features / shared
└── api/          NestJS — domain(market, fx, auth, user, holding) / global
packages/
├── calc/         계산, 반올림, 표시 형식 (big.js)
├── contracts/    경로, 요청·응답 스키마, 에러 코드 (zod)
├── theme/        디자인 토큰, 라이트·다크 CSS 변수
├── eslint-config/
└── typescript-config/
deploy/           로컬 PostgreSQL용 Docker Compose
```

## 시작하기

pnpm 10과 Docker가 필요합니다. 맞는 Node 버전은 pnpm이 내려받습니다(`devEngines`).

```bash
pnpm install
cp apps/api/.env.example apps/api/.env.local
cp apps/web/.env.example apps/web/.env.local
pnpm db:up                                # 로컬 PostgreSQL (포트 5434)
pnpm --filter @snowball/api db:migrate
pnpm --filter @snowball/api db:seed       # 선택: demo@snowball.dev / snowball-demo
pnpm dev                                  # web :3000, api :4000
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test
```

- 기본값은 가짜 소스라서 API 키 없이 돌아갑니다.
- 실제 데이터를 쓰려면 `apps/api/.env.local`에 `QUOTE_SOURCE=kis`, `INSTRUMENT_SOURCE=kis`, `FX_SOURCE=koreaexim`과 키를 넣습니다. 종목 마스터 파일은 키가 필요 없고, `pnpm --filter @snowball/api instruments:sync`로 바로 받을 수 있습니다.

> 계산 결과는 입력한 값으로 계산한 것이며 투자 권유가 아닙니다.
