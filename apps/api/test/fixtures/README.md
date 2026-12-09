# 외부 소스 fixture

테스트는 실제 외부 서버를 부르지 않고 이 파일들로 파서를 확인한다.

| 파일                                                                                              | 출처                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kis/*.mst.txt`, `kis/*.cod.txt`                                                                  | KIS 종목 마스터 파일(`new.real.download.dws.co.kr/common/master/*.zip`)에서 실제 줄 몇 개를 UTF-8로 옮김                                                                  |
| `kis/token-error.json`, `kis/invalid-secret.json`                                                 | 잘못된 키로 실제 호출한 응답                                                                                                                                              |
| `koreaexim/auth-error.json`                                                                       | 잘못된 인증키로 실제 호출한 응답                                                                                                                                          |
| `koreaexim/notice.json`                                                                           | 한국수출입은행 Open API 개발명세의 예시 응답에서 두 줄                                                                                                                    |
| `kis/token.json`, `kis/domestic-price.json`, `kis/overseas-price*.json`, `kis/token-expired.json` | 필드 이름은 KIS 공식 샘플(`koreainvestment/open-trading-api`의 `kis_auth.py`, `chk_inquire_price.py`, `chk_price.py`), 값은 예시. 실제 키로 확인하면 실제 응답으로 바꾼다 |
