# Snowball

[English](#english) | [한국어](#korean)

<a id="english"></a>

## English

**Snowball** — a stock return calculator that also tracks the holdings you keep.

### About

Snowball lets investors enter an average cost, quantity, and current price to see their profit and return right away, and work out the price needed to reach a target value.
It is a personal remake of [apwlq/StockYield](https://github.com/apwlq/StockYield), a single-page calculator, extended with sign-in and a holdings view.
A Next.js web app and a NestJS API live in one monorepo and share the same calculation package.

### Key features

- **Return calculator** — Search US and Korean stocks and see profit, return, and market value as you type, with KRW conversion for US stocks.
  <!-- TODO: screenshot -->
- **Price slider and target price** — Drag the price from −50% to +100% of the current price, or enter a target value to get the price you would need.
  <!-- TODO: screenshot -->
- **Sharing** — Share a link that carries your inputs, or save the result as an image card.
  <!-- TODO: screenshot -->
- **Holdings** — After signing in, add, edit, and remove holdings and see totals by market, refreshed every 15 seconds. Results can be added straight from the calculator.
  <!-- TODO: screenshot -->

> Quotes and exchange rates are sample data for now. <!-- TODO: update after connecting real market data -->
> Results are arithmetic on your inputs, not investment advice.

<a id="korean"></a>

## 한국어

**Snowball** — 수익률 계산과 보유 종목 평가를 한곳에서 하는 주식 계산기

### 소개

평단가·수량·현재가를 넣으면 평가손익과 수익률을 바로 보여 주고, 목표 금액까지 주가가 얼마여야 하는지도 계산합니다.
HTML 한 장짜리 계산기 [apwlq/StockYield](https://github.com/apwlq/StockYield)를 리메이크한 개인 프로젝트로, 로그인과 보유 종목 화면을 더했습니다.
Next.js 웹과 NestJS API를 모노레포 하나에 두고, 계산 규칙은 패키지로 나눠 양쪽이 같이 씁니다.

### 핵심 기능

- **수익률 계산** — 미국·국내 종목을 검색해 평가손익·수익률·평가금을 입력 즉시 계산하고, 미국 종목은 원화로 환산합니다.
  <!-- TODO: 스크린샷 -->
- **희망가 슬라이더 · 필요 주가** — 현재가 −50% ~ +100%를 움직여 결과를 보거나, 목표 평가금을 넣어 필요한 주가를 구합니다.
  <!-- TODO: 스크린샷 -->
- **결과 공유** — 입력값이 담긴 링크를 공유하거나 결과 카드를 이미지로 저장합니다.
  <!-- TODO: 스크린샷 -->
- **보유 종목** — 로그인하면 종목을 추가·수정·삭제하고, 시장별 합계를 15초마다 갱신해 봅니다. 계산기에서 바로 담을 수도 있습니다.
  <!-- TODO: 스크린샷 -->

> 시세·환율은 아직 예시 데이터입니다. <!-- TODO: 실제 시세 연동 후 문구 수정 -->
> 계산 결과는 입력한 값으로 계산한 것이며 투자 권유가 아닙니다.
