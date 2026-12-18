# SAP 프로세스 다이어그램 스타일 토큰

SAP for Me 의 SAP Signavio Process Navigator 에 올라온 솔루션 프로세스 흐름도(Solution Process Flow)를 기준으로 뽑은 시각 규칙이다. 스킬의 `scripts/sap_diagram.py` 는 이 값을 그대로 쓴다. 값을 바꿔야 하면 이 문서와 스크립트의 `TONE`·`EDGE`·`FONT` 상수를 같이 고친다.

## 1. 관찰한 원본

| 솔루션 프로세스 | 모양 | 요소 |
|---|---|---|
| BD9 Sell from Stock (S/4HANA Cloud Public Edition, EARL_SolS-013, 2026-02 Signavio 26.8 내보내기) | 레인 5, 3278×878 | Pool, Lane, Task, Collapsed Subprocess, Start Event, End Event, Parallel Gateway, Sequence Flow |
| J45 Procurement of Direct Materials (같은 시나리오) | 레인 6 | 위 요소 + Exclusive (XOR) Gateway, Text Annotation, Collapsed Pool, Message Flow(점선) |
| J59 Accounts Receivable 01 Main (같은 시나리오, Signavio 19.2.2 내보내기) | 레인 2, 2840×636 | 위 요소 + Start Timer Event |
| 55F Automotive Supply to Customer (2023-05 SAP Community 블로그의 화면 캡처) | 앱 화면 | 앱 안 렌더링 색(SVG 내보내기와 다름, 7절) |

원본은 SVG 내보내기(`diagramContentSvg`)를 읽어 색·굵기·크기를 확인했고, 화면 캡처는 앱 안 모양 확인에만 썼다. 원본 파일은 재배포하지 않는다.

## 2. 색 (SVG 내보내기 기준)

| 용도 | 채움 | 테두리 | 비고 |
|---|---|---|---|
| Task, Collapsed Subprocess | `#E3F0FF` | `#788FA6` 1px | 채움은 왼쪽 위 10% 지점이 흰색인 방사 그라데이션(white → `#E3F0FF`) |
| Pool 바탕 | `#FFF3B8` 30% 불투명 | `#FFE66B` 1px | 레인이 흰색으로 덮으므로 실제로는 캡션 띠만 노랗게 보인다 |
| Pool 캡션 띠, Collapsed Pool(외부 참여자) | `#FFF3B8` | `#FFE66B` 1px | 띠 폭 30px. Collapsed Pool 은 500×60, 글자 20px |
| Lane | `#FFFFFF` | `#FFE66B` 1px | 레인 캡션 열 30px, 글자 세로(270도 회전) |
| Gateway(Parallel, XOR) | `#EAECEE` | `#767B7F` 1px | 마름모 40×40. `+` 는 3px 선, `X` 는 채운 다각형 |
| Start Event | `#F5FAE5` | `#CEE67E` 1px | 원 r=15. Timer 는 바깥 원 점선 `5.5, 3` + 안쪽 원 r=10 + 눈금 |
| End Event | `#FFEAF4` | `#E90B0B` 3px | 원 r=14 |
| Sequence Flow, 화살촉, 사용자 아이콘 | `#788FA6` | 2px | 흰색 그림자 선(5px, 불투명 0.7)을 아래에 깐다 |
| Message Flow | 없음 | `#788FA6` 2px 점선 `3, 4` | 양 끝 마커 |
| Text Annotation | 없음 | `#000000` 1px 왼쪽 꺾쇠(`M19 0 L0 0 L0 39 L19 39`) | 글자 왼쪽 정렬 |
| 글자 | `#000000` | 없음 | 레인 이름 워터마크만 `silver` 이탤릭 |

모듈별 색 구분은 없다. 모든 활동이 같은 파랑이고, 노랑은 참여자(풀), 회색은 분기, 초록·빨강은 시작·끝에만 쓴다. 그림자·필터·굵은 글씨는 쓰지 않는다.

## 3. 도형과 크기

| 요소 | 크기(px) | 모서리 | 글자 |
|---|---|---|---|
| Task | 131.5 × 87 (최소 50 × 40) | rx=ry=10 | 12px, 가운데, 여러 줄(줄 간격 12) |
| Collapsed Subprocess | Task 와 같음 | 10 | 아래 가운데 14×14 `+` 상자(1px) |
| 사용자 작업 아이콘 | 사람 모양, 0.7배, 상자 왼쪽 위 (8, 8) | | 선·채움 `#788FA6` |
| Start/End Event | 지름 30 / 28 | 원 | 11px. 시작은 위, 끝은 아래에 이름 |
| Gateway | 40 × 40 마름모 | | 12px, 오른쪽 아래(보통 비움) |
| Pool 캡션 | 폭 30 | 직각 | 12px 세로, 가운데 |
| Lane | 높이 155~187 | 직각 | 12px 세로 캡션 + 레인 위쪽 가운데 silver 이탤릭 워터마크(1300px 마다 반복) |
| Collapsed Pool | 500 × 60 | 직각 | 20px 가운데 |

레인은 가로이고 흐름은 왼쪽에서 오른쪽이다. 상자 사이 가로 간격은 약 48px(열 간격 약 178px), 세로는 레인 안 가운데 정렬이다.

## 4. 선과 화살표

- Sequence Flow: `#788FA6` 2px, 끝 둥글게(`stroke-linecap="round"`, `stroke-linejoin="round"`), 직각 꺾임만 쓴다(대각선 없음).
- 화살촉: 마커 15×16, 경로 `M 0 3 L 15 8 L 0 13 z`, 채움·테두리 `#788FA6`, `stroke-width="2"`, `stroke-linejoin="round"`, `refX="15"`(끝점이 촉 끝).
- 그림자: 같은 경로를 흰색 5px, 불투명 0.7 로 먼저 그려 다른 선과 겹쳐도 읽히게 한다.
- 경로 관례: 오른쪽 상자로 갈 때 오른쪽 가운데에서 나가 열 사이 중간에서 세로로 꺾고 상대 상자 왼쪽 가운데로 들어간다. 같은 열 아래로 갈 때는 아래 가운데에서 나가 세로로 간다. 분기(Gateway)에서 아래 레인으로 갈 때는 아래로 내려간 뒤 오른쪽으로 꺾어 상대 상자 왼쪽으로 들어간다.
- Message Flow: 같은 색 2px, 점선 `3, 4`.
- 선 이름: 12px 검정. 세로 구간에 붙는 이름은 270도 회전한다.

## 5. 글꼴

- `font-family`: `'72', '72full', 'Open Sans', ... , sans-serif`. SAP 글꼴 72 가 기본이고 한글은 맑은 고딕으로 대체한다(스크립트는 `'72', 'Malgun Gothic', 'Apple SD Gothic Neo', 'Open Sans', Arial, sans-serif`).
- 크기: 본문 12px 하나로 통일. 이벤트 이름 11px, Collapsed Pool 제목 20px 만 예외.
- 굵기: `normal` 만 쓴다. 강조는 굵기가 아니라 도형 종류(이벤트·분기)로 한다.
- `letter-spacing="-0.01px"`, 줄 간격은 글자 크기와 같다(12px 글자에 12px).

## 6. 이름과 번호 표기

- 활동 이름은 "동사 + 목적어"(Create Sales Order, Post Goods Issue). 선택 단계는 뒤에 `(Optional)`.
- 다른 프로세스를 부를 때는 Collapsed Subprocess 로 두고 이름에 ID 를 괄호로 붙인다: `Credit Management (BD6) - Set Customer Credit (Optional)`, `Accounts Receivables (J59)`.
- 풀 캡션은 `BD9 - Sell from Stock`, 다이어그램 이름은 `BD9 - 01 - Sell from Stock` 처럼 ID 와 순번을 앞에 둔다.
- 레인 이름은 역할(Internal Sales Representative, Warehouse Clerk)이고 부서나 시스템이 아니다.
- 시작 이벤트는 사건("Customer orders Material", "Material required"), 끝 이벤트는 "End Process".
- 외부 참여자는 Collapsed Pool 로 두고 선은 Message Flow 로 잇는다(Business Network Integration (42K)).
- 범례·제목·단계 머리글은 그림 안에 없다. 문서 쪽 캡션이 제목이다.

## 7. 앱 화면(2023 캡처)과의 차이

Process Navigator 화면 안 렌더링은 레인을 세로 열로 놓고 역할 이름을 열 머리글로 보여 주며, 색도 조금 다르다: Task `#D9EFFF`(테두리 `#A9C6DE` 계열), Gateway `#FFEF9F`, 레인 머리글 바탕 `#EDEEF0`, 글자 `#1D2D3E`, 링크 `#0070F2`. 문서에 넣는 그림은 내보내기(SVG·PDF) 모양이 기준이므로 스크립트는 2절 값을 쓴다.

## 8. 스크립트가 더한 것(SAP 원본에 없는 요소)

문서용 흐름도에 필요해 넣었고 색은 2절 팔레트 안에서만 골랐다.

- 단계(phase) 머리글 행: 풀 바탕(연한 노랑) 위 12px 검정, 열 경계는 `#FFE66B` 1px 점선 `3, 4`.
- 레인 이름 둘째 줄(sub): 11px, 캡션 열을 44px 로 넓힌다.
- 상자 둘째 줄: 11px 검정.
- 범례: 풀 아래 12px 검정, 도형 견본은 2절 색.
- 띠(band): 풀 아래 상자, 기본은 Collapsed Pool 색(노랑). 리포트 탭처럼 프로세스 밖에서 보는 범위를 적는다.
- 상자 색(tone)은 blue(Task), yellow(풀·외부), gray(분기), green(시작), red(끝) 다섯 가지뿐이다.
