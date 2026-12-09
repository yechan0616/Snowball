# Snowball

평단가와 수량, 현재가를 넣으면 바로 수익금·수익률을 계산하고, 로그인하면 보유 종목을 한곳에서 평가하는 주식 수익률 계산기입니다.

[apwlq/StockYield](https://github.com/apwlq/StockYield)(HTML 한 장짜리 계산기)와 함께 쓰던 환율 서버 [The-Toast/Exchange_Rate](https://github.com/The-Toast/Exchange_Rate)를 포트폴리오용으로 다시 만들었습니다. 원본의 기능(미국·국내 계산, 희망가 슬라이더, 목표 평가금 → 필요 주가)은 그대로 두고, 웹 페이지를 긁어 오던 방식을 공식 API 구조로 바꾸고 로그인·보유 종목을 더했습니다.

<table>
  <tr>
    <td><img src="docs/screenshots/calculator.png" alt="계산기 화면" width="260"></td>
    <td><img src="docs/screenshots/portfolio.png" alt="보유 종목 화면" width="260"></td>
    <td><img src="docs/screenshots/portfolio-dark.png" alt="보유 종목 화면 (다크)" width="260"></td>
  </tr>
  <tr>
    <td align="center">계산기</td>
    <td align="center">보유 종목</td>
    <td align="center">다크 모드</td>
  </tr>
</table>

> 스크린샷의 시세·환율은 예시 데이터입니다. 계산 결과는 입력한 값으로 계산한 것이며 투자 권유가 아닙니다.

## 기능

- **계산기**: 미국·국내 종목 검색, 평단가·수량·현재가로 평가손익·수익률·평가금 계산. 미국 종목은 환율로 원화 환산
- **희망가 슬라이더**: 현재가 기준 −50% ~ +100%를 움직이며 결과 확인
- **목표 평가금 → 필요 주가**: 원하는 평가금에 닿으려면 주가가 얼마여야 하는지
- **공유**: 입력값이 URL에 담겨 링크로 공유, 결과 카드 이미지 저장, 링크 미리보기(OG) 이미지
- **로그인**: 이메일 + 비밀번호
- **보유 종목**: 추가·수정·삭제, 총 평가금과 시장별 합계, 15초마다 시세 갱신. 계산기에서 바로 "보유 종목에 추가"
- 라이트·다크(기기 설정을 따름), 상승 빨강·하락 파랑(한국 관례)

## 구조

pnpm + Turborepo 모노레포 하나에 웹과 API를 두고, 계산 규칙과 API 계약을 패키지로 나눠 양쪽이 같이 씁니다.

```
apps/
  web/        Next.js 16 (App Router) · React 19 · Emotion · TanStack Query
  api/        NestJS 11 · PostgreSQL 18 · Drizzle ORM
packages/
  calc/       계산·반올림·표시 형식 (big.js) — 웹과 API가 같은 함수를 씀
  contracts/  API 경로·요청·응답·에러 코드 (zod)
  theme/      디자인 토큰, 라이트·다크 CSS 변수
  eslint-config/, typescript-config/
```

```
브라우저 ──▶ web (Next.js) ──/api/v1──▶ api (NestJS) ──▶ PostgreSQL
                                          └──▶ 시세·환율 소스 (인터페이스 뒤)
```

## 구현 포인트

- **계산은 한 곳에만**: 수익금·수익률·원화 환산·필요 주가는 `@snowball/calc`에만 있습니다. 웹은 입력할 때마다 바로 계산하고, API는 보유 종목을 평가할 때 같은 함수를 씁니다. 그래서 두 화면의 숫자가 어긋나지 않습니다.
- **돈은 문자열 + big.js**: 가격·수량·금액·환율은 끝까지 문자열로 주고받고 `big.js`로만 계산합니다. 반올림은 표시 직전에 한 번, calc의 규칙으로만 합니다. `0.1 + 0.2` 같은 부동소수점 오차가 화면에 나오지 않습니다.
- **계약 공유**: API 경로와 요청·응답·에러 `code`는 `@snowball/contracts`의 zod 스키마 하나입니다. API는 이 스키마로 요청을 검증하고, 웹은 같은 스키마에서 나온 타입으로 응답을 받으며 보내기 전에 같은 스키마로 입력을 검사해 칸별 오류를 보여 줍니다.
- **외부 소스 추상화**: 시세·종목·환율은 `QuoteSource`, `InstrumentSource`, `FxSource` 인터페이스 뒤에 있습니다. 키가 없는 로컬과 테스트는 가짜 구현으로 돌고, 응답의 `source`로 화면에 "예시 데이터"라고 밝힙니다. 실제 연동 대상은 한국투자증권 Open API와 한국수출입은행 환율 API입니다.
- **캐시**: TTL 캐시에 같은 키 요청을 하나로 합치는 single-flight를 두고, 소스가 실패하면 만료 후 잠깐 동안 이전 값을 "지연" 표시와 함께 돌려줍니다.
- **세션·보안**: API가 발급한 불투명 세션 토큰을 HttpOnly 쿠키로 주고, DB에는 SHA-256 해시만 둡니다. 비밀번호는 Node 내장 `scrypt`로 해시합니다. 쓰기 요청은 double-submit CSRF 토큰과 `Sec-Fetch-Site`로 확인하고, 로그인·가입·비밀번호 변경에는 요청 제한을 둡니다. 에러 응답은 Problem Details(RFC 9457) 형식입니다.
- **소유권**: 다른 사람의 보유 종목은 403이 아니라 404로 답해서 있는지조차 드러내지 않습니다.
- **테스트**: calc·contracts 단위 테스트, 웹 단위 테스트, API는 Testcontainers로 실제 PostgreSQL을 띄운 e2e 테스트입니다. 테스트와 CI는 외부 서버를 호출하지 않습니다.

## 실행

Node 24, pnpm 10, Docker가 필요합니다.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env.local
cp apps/web/.env.example apps/web/.env.local

pnpm db:up                                 # 로컬 PostgreSQL (포트 5434)
pnpm --filter @snowball/api db:migrate     # 마이그레이션
pnpm --filter @snowball/api db:seed        # 예시 계정·보유 종목 (선택)
pnpm dev                                   # web :3000, api :4000
```

`db:seed`는 예시 계정 `demo@snowball.dev` / `snowball-demo`와 보유 종목 5개(국내 3, 미국 2)를 만듭니다. 여러 번 실행해도 되고, `NODE_ENV=production`에서는 실행되지 않습니다. 직접 쓰려면 `/sign-up`에서 계정을 만들면 됩니다.

기본 설정은 시세·환율 모두 가짜 소스(`QUOTE_SOURCE=fake` 등)라서 API 키 없이 돌아갑니다.

## 확인

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test
```

CI(GitHub Actions)가 PR마다 같은 순서로 실행합니다.
