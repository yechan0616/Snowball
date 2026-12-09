<div align="center">

# Snowball

평단가·수량·현재가를 넣으면 바로 수익률을 계산하고, 보유 종목을 한곳에서 평가하는 주식 수익률 계산기

</div>

<!-- TODO: 배포 후 빠른 링크 추가 (배포 링크 · 시연 영상) -->

## 프로젝트 개요

| 항목 | 내용                                            |
| ---- | ----------------------------------------------- |
| 기간 | 2026.12 ~ 진행 중 <!-- TODO: 종료 시점 확인 --> |
| 인원 | 1명                                             |
| 역할 | 기획 · 설계 · 웹 · API · DB 전부                |
| 성격 | 개인 프로젝트 (기존 오픈소스 계산기 리메이크)   |

## 기획 배경

[apwlq/StockYield](https://github.com/apwlq/StockYield)는 HTML 한 장으로 된 주식 수익률 계산기이고, 환율은 Puppeteer로 웹 페이지를 긁어 오는 서버([The-Toast/Exchange_Rate](https://github.com/The-Toast/Exchange_Rate))에서 받았습니다.
계산은 편했지만 입력을 저장할 수 없고, 스크래핑이 깨지면 환율도 멈추는 구조였습니다.
원본의 계산 기능은 그대로 두고, 공식 API 구조 · 로그인 · 보유 종목 평가를 더해 다시 만들었습니다.

## 주요 기능

| 기능                        | 설명                                                                                         |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| 수익률 계산                 | 미국·국내 종목을 검색해 평가손익·수익률·평가금을 입력 즉시 계산하고, 미국 종목은 원화로 환산 |
| 희망가 슬라이더 · 필요 주가 | 현재가 −50% ~ +100%를 움직여 결과를 보고, 목표 평가금에 닿기 위한 주가를 역산                |
| 공유                        | 입력값을 URL에 담은 링크 공유, 결과 카드 이미지 저장, 링크 미리보기(OG) 이미지               |
| 보유 종목                   | 이메일 로그인 후 종목 추가·수정·삭제, 총 평가금과 시장별 합계를 15초마다 갱신                |
| 계산기 → 보유 종목          | 계산 중인 값을 바로 담기. 로그인 전이면 로그인 후 같은 화면으로 돌아와 이어서 저장           |

<!-- TODO: 기능별 스크린샷 또는 GIF (width="700"으로 통일) -->

## 내 역할과 기여

- 모노레포(pnpm + Turborepo)를 구성하고 웹·API·공유 패키지 5개의 경계와 의존 방향을 설계했습니다.
- 계산 규칙(수익률·원화 환산·필요 주가·호가 단위)을 `@snowball/calc` 패키지 하나로 만들어 웹과 API가 같은 함수를 쓰게 했습니다.
- API 경로·요청·응답·에러 코드를 zod 스키마(`@snowball/contracts`) 하나로 정의해 양쪽 타입을 맞췄습니다.
- 시세·종목·환율 소스를 인터페이스로 분리하고, 키 없이 돌아가는 가짜 구현과 TTL 캐시(single-flight, 지연 값 대체)를 구현했습니다.
- 이메일·비밀번호 로그인을 설계·구현했습니다 (scrypt 해시, HttpOnly 세션 쿠키, double-submit CSRF, 요청 제한).
- Next.js App Router로 계산기·보유 종목·계정 화면을 만들고, 라이트·다크 테마 토큰을 정리했습니다.
- Testcontainers로 실제 PostgreSQL을 띄우는 API e2e 테스트와 GitHub Actions CI를 구성했습니다.

## 기술 스택

| 분야         | 기술                                                                          |
| ------------ | ----------------------------------------------------------------------------- |
| Frontend     | Next.js 16 (App Router) · React 19 · Emotion · TanStack Query · framer-motion |
| Backend      | NestJS 11 · zod · big.js                                                      |
| DB           | PostgreSQL 18 · Drizzle ORM                                                   |
| Test         | Vitest · Testcontainers · supertest                                           |
| Infra · 협업 | pnpm 10 · Turborepo · GitHub Actions · Docker Compose                         |

- **NestJS** (vs Hono): 모듈·DI 덕분에 시세 소스를 가짜 ↔ 실제로 바꾸는 일이 provider 교체 한 줄이고, 테스트에서도 같은 방식으로 덮어쓸 수 있어 골랐습니다.
- **Drizzle** (vs Prisma): PostgreSQL `numeric`을 문자열 그대로 돌려줘서 "돈은 문자열" 규칙을 DB까지 지킬 수 있고, SQL에 가까워 검색 정렬 같은 쿼리를 그대로 쓸 수 있습니다.
- **big.js + 문자열** (vs `number`): `0.1 + 0.2` 같은 부동소수점 오차가 금액에 섞이지 않게, 가격·수량·환율을 끝까지 문자열로 주고받고 calc 안에서만 계산합니다.

## 아키텍처

```mermaid
flowchart LR
  Browser[브라우저] --> Web[web · Next.js]
  Web -- "/api/v1" --> API[api · NestJS]
  API --> DB[(PostgreSQL)]
  API --> Sources[시세 · 종목 · 환율 소스<br/>인터페이스 / 가짜 구현]
  Calc[["@snowball/calc"]] -.-> Web
  Calc -.-> API
  Contracts[["@snowball/contracts"]] -.-> Web
  Contracts -.-> API
```

- 브라우저는 같은 출처의 `/api/v1/**`만 부르고, 웹은 DB와 외부 시세 API를 모릅니다. 외부 API 키는 API 서버에만 둡니다.
- 웹은 입력할 때마다 calc로 바로 계산하고, API는 보유 종목을 평가할 때 같은 calc 함수를 씁니다.
- 외부 소스는 인터페이스 뒤에 있어, 로컬과 테스트는 가짜 구현으로 돌고 응답의 `source`로 화면에 "예시 데이터"라고 밝힙니다.

<details>
<summary>ERD</summary>

```mermaid
erDiagram
  app_user ||--o{ user_session : has
  app_user ||--o{ holding : owns
  instrument ||--o{ holding : "market + symbol"

  app_user {
    uuid id PK
    varchar email UK
    varchar password_hash
    varchar name
  }
  user_session {
    uuid id PK
    uuid user_id FK
    bytea token_hash UK
    timestamptz last_used_at
    timestamptz expires_at
  }
  instrument {
    uuid id PK
    varchar market
    varchar symbol
    varchar exchange
    varchar name
    boolean listed
  }
  holding {
    uuid id PK
    uuid user_id FK
    varchar market
    varchar symbol
    numeric avg_price
    numeric quantity
    varchar memo
  }
```

</details>

## 트러블슈팅

<details>
<summary>환율 소스가 실패하면 이전 값으로 대체해야 하는데, 한 번도 대체되지 않았습니다</summary>

- **문제 상황**: 환율 소스가 실패하면 만료된 이전 값을 "지연" 표시와 함께 돌려주도록 만들었지만, 테스트에서 실패 시 항상 에러가 났습니다.
- **원인 분석**: "지연 값을 허용하는 시간"을 저장 시점부터 TTL과 같은 길이로 쟀습니다. 값이 만료되는 순간 지연 허용 시간도 함께 끝나서, 대체할 값이 남아 있지 않았습니다.
- **해결 방법**: 지연 허용 시간을 TTL이 끝난 뒤부터 따로 재도록 `getStale(key, graceMs)`를 바꿨습니다(나이 < TTL + grace). 소스가 실패할 때만 이 값을 꺼냅니다.
- **결과**: 소스가 실패하면 10분 안의 이전 값은 `stale: true`로 주고, 값이 없으면 503을 주는 것을 시계를 움직이는 e2e 테스트와 캐시 단위 테스트로 고정했습니다.

</details>

<details>
<summary>로그인·로그아웃 후 헤더의 사용자 메뉴가 바뀌지 않았습니다</summary>

- **문제 상황**: 로그인하거나 로그아웃해도 새로고침 전까지 헤더가 이전 상태로 남았습니다.
- **원인 분석**: 세션이 바뀔 때 사용자 데이터를 지우려고 `removeQueries(['me'])`를 불렀는데, TanStack Query는 키를 접두사로 맞추기 때문에 헤더가 구독하던 `['me', 'profile']` 쿼리까지 지웠습니다. 구독 중인 쿼리가 사라지니 화면이 다시 그려지지 않았습니다.
- **해결 방법**: 쿼리를 통째로 지우는 대신 세션 변경을 한 함수(`applySession`)로 모아, 프로필 쿼리는 남겨 두고 값만 바꾸고 나머지 사용자 데이터만 지우도록 했습니다.
- **결과**: 로그인·로그아웃·탈퇴 직후 헤더가 바로 바뀌는 것을 브라우저 자동화로 확인했습니다.

</details>

<details>
<summary>요청 제한(429) 응답에 Retry-After 헤더가 빠져 있었습니다</summary>

- **문제 상황**: 로그인을 너무 많이 시도하면 429를 주고, 화면에는 "N초 뒤에 다시 시도"를 보여 주려 했지만 헤더가 없었습니다.
- **원인 분석**: `@nestjs/throttler`에서 이름을 붙인 제한 규칙은 `Retry-After`가 아니라 `Retry-After-<이름>` 헤더를 붙였습니다.
- **해결 방법**: 규칙 이름을 기본값으로 바꿔 표준 헤더가 나오게 하고, 에러 필터가 그 값을 Problem Details 본문의 `retryAfterSeconds`에도 넣도록 했습니다.
- **결과**: 429 응답에 `Retry-After`가 있고 본문의 `retryAfterSeconds`와 같은 값인지 e2e 테스트로 확인합니다.

</details>

## 성과 및 배운 점

- 테스트 225개: calc 67 · contracts 26 · web 31 · api e2e 101. CI가 PR마다 format · lint · typecheck · test를 돌립니다.
- 계산 규칙을 패키지 하나에 두니 웹의 즉시 계산과 API의 보유 종목 평가가 같은 숫자를 내는지 따로 맞출 필요가 없었습니다.
- 외부 API를 인터페이스 뒤에 먼저 두고 가짜 구현으로 화면과 테스트를 끝까지 만든 덕분에, 키 발급을 기다리지 않고 기능을 완성할 수 있었습니다.
- 세 번의 트러블슈팅 모두 테스트나 브라우저 확인에서 드러났고, 고친 뒤에는 같은 상황을 테스트로 고정했습니다.

<!-- TODO: 배포 후 정량 성과(사용자 수 등)가 생기면 추가 -->

## 실행 방법

<details>
<summary>로컬 실행</summary>

Node 24, pnpm 10, Docker가 필요합니다. 기본 설정은 시세·환율 모두 가짜 소스라서 API 키 없이 돌아갑니다.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env.local
cp apps/web/.env.example apps/web/.env.local

pnpm db:up                                 # 로컬 PostgreSQL (포트 5434)
pnpm --filter @snowball/api db:migrate     # 마이그레이션
pnpm --filter @snowball/api db:seed        # 예시 계정 · 보유 종목 (선택)
pnpm dev                                   # web :3000, api :4000
```

`db:seed`는 예시 계정 `demo@snowball.dev` / `snowball-demo`와 보유 종목 5개를 만듭니다.

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test
```

</details>

> 계산 결과는 입력한 값으로 계산한 것이며 투자 권유가 아닙니다.
