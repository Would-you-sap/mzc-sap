# 값의 출처와 다시 맞추는 방법

## 1. 값의 출처

| 출처 | 내용 | 위치 |
|---|---|---|
| SapRm.dll 테마 리소스 | 테마별 XML(색 약 1,000~1,200개, 치수 약 1,050개, 글꼴 약 185개)과 비트맵. SAP GUI 8.00 64bit 에서 추출 (2026-10-21, 사용자 승인) | `rea-pilot\sapgui-theme\raw`, 풀어 쓴 값은 `parsed\*_colors.csv`, `*_metrics_fonts.json` |
| 아이콘 대응표 | SHAREDTHEMEXML 1605 (SAPGUI-Icons 1.8, 아이콘 이름과 유니코드) | `assets/sapgui-icons.js` |
| S4H Signature 화면 | 선택화면, ALV 스크린샷 2장 (200% 배율) | `스크린샷 2026-10-21 152742.png`, `152748.png` |
| S4H Quartz 화면 | Easy Access, ABAP 편집기, 선택화면, ALV 스크린샷 4장 (200% 배율) | 같은 폴더 `155001`, `155018`, `155023`, `155034` |
| 실제 개발 프로그램 | 실제 FI 전기 리포트 한 건의 ABAP 소스 (Mass Download). 버튼 위치, 펼치기 방식, 보기별 합계, 팝업, 아이콘 상수 | 프로젝트 소스라 저장소에 넣지 않는다 |
| 아이콘 설명 | SHAREDTHEMEXML 1605 의 독일어 ShortText. ABAP 아이콘 상수와 글꼴 이름을 뜻으로 맞추는 데 쓴다 | `scripts/icon_texts.json` |
| Horizon 테마 정의 파일 | SAP GUI 8.10 설치본의 `Theming\Base\Horizon.h` (컨트롤 항목 1,506개)와 `Horizon_formula.h` (파라미터 계산식 950개). 글자로 된 파일이라 그대로 읽는다 (2026-12-11) | 원본 사본 `rea-pilot\sapgui-theme\raw\theming_8.10`, 풀어 쓴 값 `parsed\horizon_tokens.csv`, 토큰 `horizon\sap-horizon-tokens.css` |
| Horizon 옵션 창 화면 | SAP GUI 옵션 창(Visual Design) 스크린샷 1장 (150% 배율) | `스크린샷 2026-12-11 091626.png` |
| S4H Horizon 화면 | ZDEMO_SD_ORDER_TRACK 선택화면, 다중 선택 창, 전체 화면 ALV, 행 선택, SA38 오류 메시지. 창 캡처(PrintWindow, 150% 배율)와 SAP GUI 스크립팅이 준 요소 좌표 (2026-12-11) | `rea-pilot\sapgui-theme\raw\horizon_screens` 의 `02_sel_1`, `04_multi_1`, `05_alv_1`, `06_alv_sel_1`, `07_error_1` 과 `*_dump.txt` |
| 대조용 시안 | 위 화면을 키트로 다시 그린 것. 같은 크기로 찍어 픽셀을 견준다 | `rea-pilot\sapgui-theme\horizon\calib\ZDEMO_SD_ORDER_TRACK_calib.src.html`, 찍기 `tools\calib_shot.ps1`, 견주기 `tools\px_diff.py`, `tools\px_bbox_diff.py` |
| UI5 Horizon 테마 | S4H 의 UI5 1.120.27 `sap_horizon` 테마 파일 (Fiori 런치패드와 같은 값) | `rea-pilot\sapgui-theme\raw\ui5_1.120.27_sap_horizon`, `parsed\ui5_*.json` |

위치 열의 `rea-pilot\...` 폴더와 스크린샷은 값을 처음 잰 작업 PC 기준이고 이 저장소에는 들어 있지 않다.

실측으로 확인한 동작:

- ALV 표준 툴바 순서와 아이콘 (Quartz `155034`): 상세 | 정렬 2 찾기 2 필터▾ | 인쇄 보기▾ 내보내기▾ | 레이아웃▾ | 정보. 합계 단추는 숫자 열이 있을 때 필터 뒤에 온다 (이 캡처에는 숫자 열이 없어 직접 보지 못함, 아이콘은 ICON_SUM `b_summ`).
- 전체 펼치기·접기 아이콘 (Quartz `155018` 의 저장소 브라우저 툴바): 아래·위 겹화살표, `b_aexp` / `b_acom` 과 같다.
- 한 줄 라디오 배치 (Signature `152748`): "업로드 ○  조회 ◉", 글자 다음 단추. 엔진 기본 배치와 같다.

- **Signature 의 정체**: 리소스 이름은 TRADESHOW 다. 스크린샷 제목 띠 색이 TRADESHOW 조각 색과 한 줄씩 일치해서 확정했다.
- **값이 다를 때**: 실측값과 XML 값이 다르면 실측값을 따른다. 예를 들어 Quartz 강조 버튼은 XML 조각이 `#007CC0` 이지만 실제 화면은 `#0A6ED1` 이다.
- **출처 표시**: 테마 CSS 의 주석에 값마다 출처를 적어 두었다. `[실측]` 은 화면 실측, `[RM_...]` 은 XML 항목, `[조각]` 은 비트맵 조각, `[추정]` 은 대조하지 못한 값이다. `horizon.css` 는 표기가 다르다 (5장).

## 2. 아직 추정인 값

| 테마 | 항목 |
|---|---|
| 공통 | 한국어 로그온 문구(`lang: 'KO'`) |
| 공통 (동작) | 선택한 행에서 셀 색이 선택 색에 덮이는 것, `stack: true` 라디오의 단추·글자 간격 |
| 공통 (합계) | 통화·단위가 섞일 때 합계 행 배치(열마다 위에서부터 채움, 줄 순서는 통화·단위 키 순), `ref` 없는 열이 첫 줄에만 나오는 것, 소계 행 첫 칸 표시 |
| 공통 (배치) | 보이는 길이 19 이상인 범위 필드의 "to" 위치(엔진은 33 + 길이 + 1, 최소 52칸), `noInt` 다중 선택 단추 위치(입력 끝 + 2칸), Quartz 한 줄 라디오 레이블 뒤 콜론, "+/-" 펼치기 열 폭 |
| 공통 (글꼴) | 입력 글자의 고정폭 돋움체는 한국어 Windows 의 동작이다. 어떤 입력이 본문 글꼴로 나오는지(실측은 파일 경로 입력 한 건)는 더 봐야 한다. Signature 입력 글꼴은 대조하지 않았다 |
| 공통 (팝업) | 팝업 전체 모양: 머리 막대 높이와 색, 위치, 단추 배치, 물음표 아이콘 크기. 테마 변수로 그린 근사다 |
| Quartz | 필수 입력 표시, 다중 선택 단추 모양, ALV 합계 행과 소계 색, 선택 행 색, 핫스팟 글자색, 강조 버튼 hover 색 |
| Signature | ALV 머리글 칸 사이 구분선 색, ALV 표준 툴바 순서 (Quartz 순서를 그대로 씀) |

선택 행 색은 S4H 에서 셀 색이 있는 ALV(예: 시안과 같은 조건부 빨간 셀)를 열고 그 행을 선택한 스크린샷 한 장이면 확인된다. 셀 색이 남으면 `sapgui-base.css` 의 `tr:not(.is-selected) > td.is-cell` 규칙에서 `:not(.is-selected)` 를 빼면 된다. 팝업은 POPUP_TO_CONFIRM 이 뜨는 화면(예: 아무 프로그램에서 저장하지 않고 뒤로) 캡처 한 장이면 머리 막대와 단추를 맞출 수 있다.

## 3. 새 화면으로 다시 맞추는 방법

1. SAP GUI 에서 맞추려는 화면을 연다. 같은 테마, 같은 배율로 Windows 캡처(Win+Shift+S)를 한다. 캡처 원본 PNG 를 쓴다. 대화창에 붙여 넣은 이미지는 크기가 줄어 있어 쓸 수 없다.
2. 배율을 확인한다. Quartz 머리 막대는 48px, Signature 제목 띠는 33px 이다. 캡처에서 잰 높이를 이 값으로 나누면 배율이 나온다 (S4H 는 2.0).
3. 세로선과 가로선을 따라 색이 바뀌는 지점을 뽑아 막대 높이와 색을 잰다. 픽셀 프로파일은 Python PIL 로 `im.getpixel` 을 한 줄씩 읽어 같은 색 구간을 묶으면 된다.
4. 글자는 글꼴 후보(`72`, `Arial Unicode MS`)로 같은 문자열을 그려 폭을 비교해 글꼴과 크기를 정한다.
5. 고친 값은 `assets/quartz.css`, `assets/horizon.css`, `assets/signature.css` 가운데 그 테마 파일의 변수에 넣고 주석을 `[실측]` 으로 바꾼다. 같은 화면을 시안으로 만들어 `render_check.py` 로 찍은 뒤 실제 캡처와 나란히 놓고 비교한다.

## 4. 다른 시스템이나 테마

- **Signature 시스템별 색상**: 이 옵션(`SignatureSystemDependentColorsActive`)이 켜져 있으면 시스템마다 색조가 바뀐다. S4H 는 기본 색이었다. 다른 시스템 화면이 푸르지 않으면 그 시스템 캡처로 `signature.css` 색만 다시 맞춘다.
- **다른 테마**: Belize, Blue Crystal, Corbu, High Contrast 값도 SapRm.dll 에 있다. 필요하면 같은 방법으로 추출하고 실측해서 테마 CSS 를 하나 더 만든다.
- **Horizon 의 어두운 테마와 고대비 테마**: 8.10 의 `Theming\Base` 에 `HorizonDark.h`, `HorizonHCB.h`, `HorizonHCW.h` 가 함께 있다. 풀어 쓴 값은 `rea-pilot\sapgui-theme\parsed\horizon_dark_tokens.csv` 등에 있으니 `horizon.css` 를 복사해 색만 바꾸면 된다.

## 5. Horizon 테마

Horizon 은 SAP GUI 8.10 부터 있다. 8.00 의 SapRm.dll 에는 없었고 8.10 의 SapRm.dll 에는 `HORIZON_THEMEXML` 이 있지만 `QUARTZ_THEMEXML` 과 바이트까지 같다. Horizon 의 모양은 `Theming\Base\Horizon.h` 가 정한다. 이 파일은 컨트롤과 상태별로 색, 선, 모서리, 높이, 글자 크기를 적은 글자 파일이고 값 옆에 SAP 테마 파라미터 이름(`@sapField_BorderColor` 등)이 붙어 있다.

### 값을 정한 방법

8.10 에는 같은 형식의 `Quartz.h` 도 들어 있다. `Quartz.h` 값을 Quartz 실측값과 견주면 어느 키가 화면의 어느 부분인지 알 수 있다. 그 짝을 Horizon 에 그대로 옮겼다.

| 화면 부분 | 짝이 되는 키 | Quartz.h 값 = Quartz 실측 | Horizon.h 값 |
|---|---|---|---|
| 화면 바탕 | UserArea | `#f7f7f7` | `#f5f6f7` |
| 메뉴 줄 | Caption | `#354a5f` | `#0051b0` |
| 머리 막대 | Titlebar | `#354a5f`, 높이 48 | `#ffffff`, 높이 48 |
| 레이블 글자 | Label | `#6a6d70` | `#131e29` |
| 입력 테두리 | InputField | `#89919a` | 위와 옆 `#c8d1da`, 아래 `#556b81` |
| ALV 툴바 버튼 | Button | 흰 바탕, 테두리 `#0854a0` | 흰 바탕, 테두리 `#bcc3ca` |
| ALV 머리글 | TableColumnHeader | `#f2f2f2`, 아래 선 `#d8d8d8` | `#ffffff`, 아래 선 `#a8b2bd` |
| 조회 전용 셀 | TableRow-ReadOnly | `#EDEDED` | `#eaecee` |
| 줄무늬 | @sapList_AlternatingBackground | `#f7f7f7` | `#f5f6f7` |
| 푸터 테두리 | Footer | `#89919a` | `#758ca4` |
| 강조 버튼 | EmphasizedButton | `#0a6ed1` | `#0070f2` |

높이와 여백 키(Titlebar 48, Toolbar 48, Footer 40, Button 26, TableRow 25, TableColumnHeader 32, InputField 여백 5)는 두 파일에서 값이 같다. 처음에는 배치 치수를 Quartz 실측값으로 두었다. 2026-12-11 에 S4H 를 Horizon 으로 띄운 화면을 재서 아래 "본 화면에서 잰 값" 으로 바꿨다.
### horizon.css 의 출처 표기

| 표기 | 뜻 |
|---|---|
| `[실측]` | S4H 를 Horizon 으로 띄운 본 화면 캡처(150%)와 스크립팅 좌표에서 잰 값 |
| `[H.h 키]`, `[@sap...]` | `Horizon.h` 의 컨트롤 항목 값, 그 값이 가리키는 테마 파라미터 |
| `[실측-옵션]` | Horizon 옵션 창 캡처(150%)에서 잰 값. 창 테두리, 창 머리, 화면 바탕, 입력 위·아래 선, 그룹 상자 선과 모서리, 표 안 선, 선택 줄, 포커스, 체크박스, 푸터, 강조 버튼, 푸터의 테두리 없는 버튼이 `Horizon.h` 값과 같았다 |
| `[Q실측]` | Quartz 실측 배치 치수를 그대로 쓴 값 |
| `[XML]` | `HORIZON_THEMEXML` 값 (Quartz XML 과 같다) |
| `[미대조]` | Horizon 본 화면과 아직 대조하지 못한 값 |

### 본 화면에서 잰 값 (2026-12-11)

S4H 에서 ZDEMO_SD_ORDER_TRACK 을 Horizon 으로 띄워 창 캡처와 스크립팅 좌표로 쟀다. 150% 화면이라 값을 1.5 로 나눴다. 키트로 같은 화면을 그려 같은 배율로 찍고 요소 상자를 견주니 대부분 1~2px 안에서 맞았다.

| 항목 | 값 |
|---|---|
| 창 머리 | 높이 31px, 햄버거 16 x 12 (창 안쪽에서 16px), 메뉴 글자 14px 흰색 밑줄. 창이 비활성이면 바탕 `#789FCB` 에 메뉴 대신 창 제목이 굵게 나온다 |
| 머리 막대 | 48px 흰 바탕, 뒤로 단추 `#0064D9`, 로고 `#009EDC` 70 x 31, 제목은 가운데 보통 굵기. 한글 제목 글자는 `Horizon.h` 의 24px 가 아니라 21.5px 크기였다 |
| 툴바 | 48px, 명령 필드 156 x 26, 버튼 높이 26, 간격 8, 아이콘 버튼 폭 25.3. 아이콘은 Belize 글꼴 한 조각 파랑 선 그림 |
| 다이나프로 칸 | 1칸 10px, 행 32px, 입력 높이 26px, 입력 폭 = 10px x 길이 + 9.3px. 레이블 1칸, 입력 33칸, "to" 52칸, 두 번째 입력 58칸, 다중 선택 77칸 (보이는 길이 18 까지 고정) |
| 레이블 | 오른쪽 정렬 `#131E29`, "판매조직:*" 처럼 별표가 콜론 뒤 (`#BA066C` 굵게), 범위는 "to:". 체크박스는 "글자: □" 로 상자가 입력 칸에 놓인다. 다이나프로 강조 레이블은 `#0064D9` |
| 입력 글자 | 고정폭 돋움체 13.3px (한국어 Windows). 숫자형 입력은 오른쪽 정렬, 끝에 12.7px 여백. Quartz 캡처도 같은 글꼴이었다 |
| 블록 | 상자 폭 1189.3px, 제목 띠 25px (16px 보통 굵기, 상자 밖), 상자 흰 바탕 모서리 8px, 위 선 `#A8B2BD`, 옆과 아래 `#D9D9D9`, 상자 사이 17px |
| 다중 선택 단추 | 39 x 27 흰 바탕 모서리 8px, 아이콘 B_MORE(상자와 화살표) `#0064D9` |
| 오류 입력 | 바탕 `#FFEAF4`, 테두리 `#FFC6E1`, 아래 2px `#E90B0B` |
| 하단 | 40px 상자 모서리 12px, 옆과 아래 7.3px. 메시지가 있으면 테두리가 종류 색 (성공 `#30914C`, 오류 `#E90B0B` 실측). 아이콘 18px, 한글 메시지 글자는 0.75 배. Execute 66.7 x 26.7 굵게 |
| 전체 화면 ALV | 표준 기능이 애플리케이션 툴바 아이콘 버튼 (상세, 정렬 2, 필터, 합계, 인쇄 미리보기, Excel, 로컬 파일, 메일, 레이아웃 변경, 정보, More), 오른쪽에 찾기와 인쇄. 그리드는 툴바 아래 20.7px, 선택 열 없음 |
| ALV 그리드 | 머리글 31.3px 흰 바탕, 아래 선 `#A8B2BD`, 한글 머리글은 0.75 배 글자. 행 26px, 칸 바탕 `#EAECEE`, 줄무늬 `#F2F2F2`, 키 열 `#E1F4FF` (줄무늬 짝수 행에서는 줄무늬 색), 행 사이 진한 점선 `#556B81`, 핫스팟은 본문색 밑줄, 선택 행 `#EBF8FF` 에 위아래 `#0064D9` 선. 열 폭 = 8.67px x 출력 길이 + 28px |
| 표 안 아이콘 | SAPGUI-icons 여러 조각, 초록 `#256F3A`. 신호등 25 x 8px, 칸 가운데 |
| 다중 선택 창 | 각진 1px `#758CA4` 테두리, 흰 머리 40px (굵은 16px 제목 가운데, 왼쪽 햄버거, 오른쪽 X `#0064D9`), 아래 선 `#758CA4`, 바닥 40px 위 선 `#D9D9D9`, 테두리 없는 26px 버튼 (확인 `#256F3A`, 취소 `#AA0808`) |

### 아직 대조하지 못한 값

| 항목 | 지금 값 | 근거 |
|---|---|---|
| 컨테이너 ALV(CL_GUI_ALV_GRID) 자체 툴바 | 띠 없음, `Button` 모양 흰 버튼 | Quartz 실측 구조 + `Horizon.h`. `BCALV_GRID_DEMO` 를 Horizon 으로 찍으면 맞출 수 있다 |
| 확인 팝업(POPUP_TO_CONFIRM) 단추 | Yes 강조, No·Cancel 테두리 없음 | 다중 선택 창 틀에 맞춘 근사 |
| ALV 선택 열, 합계·소계 색 | 체크박스 열, `#FEE056`, `#FFF3BD` | 실측 ALV 에 선택 열과 합계가 없었다 |
| 경고·정보 메시지 색, 빨강·노랑 아이콘 색 | `#DD6100`, `#0070F2`, `#AA0808`, `#E76500` | 성공·오류와 같은 계열 파라미터 값 |
| 한 줄에 하나씩 두는 라디오(`stack`) 배치 | 체크박스처럼 "글자: ◉" | 체크박스 실측을 따른 추정 |
| 다중 선택 단추에 값이 있을 때, NO INTERVALS 단추 위치 | 초록 아이콘, 입력 끝 + 2칸 | 실측 없음 |
| 영문 ALV 머리글 글자 크기 | 14px | 실측 머리글이 모두 한글이었다 |
| 창 머리 오른쪽 아이콘 | 그리지 않음 | 실제 화면에는 스크립트 실행 중 표시, Screen Personas, SNC 자물쇠 아이콘이 시스템에 따라 붙는다 |

Quartz 도 블록 폭(122칸 x 9.75 = 1189.5px)이 Horizon 실측 블록 폭(1189.3px)과 같아 실제 칸 폭은 10px 일 가능성이 높다. Quartz 캡처에는 범위 입력이 없어 확인하지 못했다.
### 다시 뽑는 방법

`rea-pilot\sapgui-theme\tools` 의 `parse_theme_h.py` 가 설치 폴더의 `Theming\Base\*.h` 를 모두 풀어 쓰고 `compare_theme_h.py quartz horizon <정규식>` 이 두 테마의 같은 키를 나란히 보여 준다. SAP GUI 를 올린 뒤에는 이 둘을 다시 돌려 바뀐 값을 `horizon.css` 에 옮긴다. 화면 치수를 다시 맞출 때는 `horizon\calib` 의 대조용 시안을 고쳐 `tools\calib_shot.ps1` 로 150% 로 찍는다. 그다음 `px_bbox_diff.py <실제.png> <시안.png> 이름=x0,y0,x1,y1 ...` 으로 글자·아이콘 상자를, `px_diff.py ... v|h <위치>` 로 선과 띠를 견준다. 실제 창 캡처는 왼쪽 9px, 위 8px 이 보이지 않는 창 테두리라 두 도구가 그만큼 밀어 읽는다. 시안 밖의 HTML 이나 프레젠테이션에 Horizon 색을 쓸 때는 `rea-pilot\sapgui-theme\horizon\HORIZON_디자인_가이드.md` 와 토큰 파일을 쓴다.
