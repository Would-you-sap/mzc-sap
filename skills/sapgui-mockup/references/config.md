# MOCK 설정 형식

`template.src.html` 안의 `MOCK` 객체 하나가 시안 전체다. `SGKMock.start(MOCK)` 가 이것을 읽어 화면을 그린다.

## 목차
1. 최상위
2. 화면 공통
3. 선택화면 (`type: 'selection'`)
4. ALV 화면 (`type: 'alv'`)
5. 사용자 정의 화면 (`type: 'custom'`)
6. 버튼 정의
7. 주소 매개변수

## 1. 최상위

| 키 | 필수 | 설명 |
|---|---|---|
| `program` | 예 | 프로그램 ID. 조작 막대에 표시 |
| `title` | 예 | 기본 창 제목 (화면별 `title` 이 없을 때) |
| `version` |  | 조작 막대 표시용. 예: `'시안 v1'` |
| `lang` |  | SAP GUI 고정 문구 언어. `'EN'`(기본) 또는 `'KO'` |
| `sys` |  | `{ sid, inst, client, host }`. 상태표시줄과 Quartz·Horizon 메뉴 막대에 표시. 빼면 `DEV (1) 100`, 호스트 `sapdev` 가 나온다. 템플릿 값(S4H, vhcals4hci)은 S/4HANA 데모 시스템이니 고객사 프로젝트면 그 시스템 값으로 바꾸거나 기본값을 쓴다 |
| `theme` |  | 처음 보이는 테마. `'signature'`, `'quartz'`, `'horizon'` 가운데 하나. 빼면 보는 사람이 마지막에 고른 테마, 없으면 Signature |
| `flow` |  | `false` 면 "흐름" 보기(화면을 위아래로 이어 보기)를 없앤다 |
| `screens` | 예 | 화면 배열. 순서대로 조작 막대에 나오고, 실행(F8)은 다음 화면으로 넘어간다 |

## 2. 화면 공통

| 키 | 설명 |
|---|---|
| `id` | 화면 ID (영문). 주소 `?view=` 와 버튼 `goto` 에 쓴다 |
| `label` | 조작 막대 버튼 글자 |
| `type` | `'selection'`, `'alv'`, `'custom'` |
| `title` | 이 화면의 창 제목 |
| `menu` | 메뉴 막대 항목 배열. 기본 `['Program','Edit','Goto','System','Help']` |
| `apptb` | 애플리케이션 툴바 버튼 (6장 버튼 정의) |
| `footer` | Quartz·Horizon 하단 버튼. 선택화면은 Execute 가 자동으로 들어간다 |
| `note` | 스펙 ID 표시를 켰을 때 창 위에 나오는 설계 메모. `\n` 으로 줄을 나눌 수 있다 |
| `enterText` | 흐름 보기에서 이 화면 앞에 나오는 구분 문구. 예: `'F8 실행 후 ALV 표시'`. 없으면 라디오 항목의 `runTo` 로 오는 화면은 "갈래: 선택화면에서 출력 방식 = '상세' 선택 후 실행(F8)" 이 자동으로 붙는다 |
| `runTo` | 선택화면에서 실행했을 때 갈 화면 ID (기본: 다음 화면) |
| `height` | 창 최소 높이(px) |
| `saveEnabled` | Signature 시스템 툴바의 저장 아이콘을 켤지 |

## 3. 선택화면

```js
{ id: 'sel', label: '선택화면', type: 'selection',
  blocks: [
    { title: '조회 조건', rows: [ ...행... ] },
    { rows: [ ...행... ] }            // 제목 없는 블록
  ],
  variants: false }                   // 저장된 변형이 없는 프로그램: 변형 가져오기 단추를 그리지 않는다 (기본은 그림)
```

행 유형:

| `type` | 키 | 모양 |
|---|---|---|
| `param` | `label`, `field`, `value`, `len`, `vlen`, `req`, `f4`, `focus`, `num`, `out`, `outCol` | 단일 입력 (PARAMETERS). `num: true` 면 숫자형(TYPE i, p)이라 값을 오른쪽에 붙인다. `out` 은 입력 오른쪽 출력 텍스트 (예: 회사명). 기본 SAP 동작이 아니라 개발자가 따로 넣는 것이니 요청에 있을 때만 쓴다 |
| `range` | `label`, `field`, `low`, `high`, `len`, `vlen`, `req`, `f4`, `focus`, `multi`, `multiOn`, `noInt` | 범위 입력 (SELECT-OPTIONS). 다중 선택 단추 포함. `multiOn: true` 면 값이 있는 초록 화살표, `multi: false` 면 단추 없음 (NO-EXTENSION). `noInt: true` 면 "to" 와 두 번째 입력 없이 입력 하나와 다중 선택 단추만 (NO INTERVALS) |
| `radio` | `items: [{ label, field, on, col, runTo, note }]`, `stack`, `label`, `showLabel`, `note` | 라디오 그룹. 누르면 바뀌고, 고른 항목의 `runTo` 가 실행(F8) 대상 화면이 된다. 기본은 한 줄에 "글자 ◉" 를 1칸부터 17칸 간격으로 둔다 (BEGIN OF LINE 배치). 그룹 `label` 은 기본으로 화면에 그려지지 않고 메모 목록 제목과 흐름 보기 문구에만 쓰인다. `showLabel: true` 면 `label` 을 다른 필드 레이블처럼 1~31칸에 쓰고 항목은 33칸부터 둔다. `stack: true` 면 한 줄에 하나씩 "◉ 글자" 로 둔다 (일반 PARAMETERS 배치, `showLabel` 은 쓰지 않음). 그룹 `note` 번호는 첫 항목 옆(`showLabel` 이면 그룹 이름 옆)에 붙는다 |
| `check` | `label`, `field`, `on`(기본 `false`), `col`, `note`, `keepIf`, `filterScreens` | 체크박스 (AS CHECKBOX). 누르면 바뀐다. `keepIf` 는 켜졌을 때 ALV 에 남길 행 조건 함수다. 예: `keepIf: r => r.stat !== 's_tl_g'` (출하완료 제외). 모든 ALV 화면에 걸리고, `filterScreens: ['alv']` 로 대상 화면을 좁힌다 |
| `file` | `label`(선택), `value`, `len`(기본 60), `vlen`, `f4` | 파일 경로 입력. 레이블이 없으면 1칸부터. 검색 단추는 항상 보인다 (`f4: false` 면 숨김) |
| `text` | `value`, `col` | 출력 텍스트 한 줄 (SELECTION-SCREEN COMMENT) |
| `blank` |  | 빈 줄 (SKIP) |

- **`len` 과 `vlen`**: `len` 은 DDIC 길이, `vlen` 은 화면에 보이는 길이(VISIBLE LENGTH)다. 자재 40자처럼 길면 `len: 40, vlen: 18` 로 써야 블록 폭(122칸)을 넘지 않는다.
- **`f4`**: 검색 도움말이 있다는 뜻이다. 단추는 실제 GUI 처럼 커서가 있는 필드(`focus: true`)에만 그린다. 항상 보이게 하려면 `f4: 'always'`.
- **`note`**: 모든 행과 블록(`{ title, note, rows }`)에 줄 수 있다. 스펙 ID 표시를 켜면 레이블 옆에 빨간 번호가 붙고, 내용은 창 위 메모 상자에 번호 목록으로 모인다. 길어도 화면을 덮지 않는다.
- **`field`**: 스펙 ID 표시 때 레이블 옆에 작게 나온다.

## 4. ALV 화면

```js
{ id: 'alv', label: 'ALV 결과', type: 'alv',
  message: '{rows}건을 조회했습니다.',        // {rows} 행 수, {children} 하위 행 수
  fullscreen: true,                          // 전체 화면 ALV (REUSE_ALV_GRID_DISPLAY, CL_SALV_TABLE 전체 화면). 아래 설명
  apptb: [ ... ],                            // GUI 상태 버튼
  toolbar: [ ... ],                          // ALV 툴바 사용자 버튼 (표준 버튼 뒤에 붙음)
  selection: true,                           // 선택 열 (기본 true)
  zebra: true,                               // 줄무늬 (기본: 계층 행이 없으면 true)
  columns: [ ...열... ],
  rows: [ ...행... ],
  totals: { k: '값' },                       // 합계 행 값을 직접 줄 때. false 면 합계 행 없음
  subtotalBy: 'rv_belnr' }                   // 이 열 값마다 소계 행 (그 열 순서로 정렬된다)
```

`fullscreen: true` 면 그리드에 자체 툴바가 없고 표준 기능(상세, 정렬, 필터, 합계, 인쇄 미리보기, Excel, 로컬 파일, 메일, 레이아웃 변경, 정보)이 애플리케이션 툴바에 아이콘 버튼으로 나온다. 찾기와 인쇄는 Quartz·Horizon 에서 툴바 오른쪽 Exit 앞에 온다. `toolbar` 사용자 버튼도 같은 줄에 붙는다. 빼면 컨테이너에 올린 ALV(CL_GUI_ALV_GRID)처럼 그리드 위에 자체 툴바를 그린다. 순서와 아이콘은 S4H Horizon 실측이다.

합계·소계 (`totals`, `subtotalBy` 는 화면이나 보기에 준다):

- `totals: false` 면 합계 행을 그리지 않는다. 실제 프로그램에서 계층 보기는 합계 없이, 상세 보기만 합계를 내는 경우가 많다 (DO_SUM 을 보기마다 다르게).
- `subtotalBy: '열 k'` 를 주면 그 열 값으로 행을 정렬하고(같은 값끼리는 원래 순서), 값이 바뀔 때마다 소계 행을 넣는다 (정렬 기준 SUBTOT). 소계 행은 테마의 소계 색이고, 첫 줄의 그 열 칸에 묶음 값이 나온다. 통화·단위가 섞이면 소계도 `ref` 값마다 줄이 생긴다.

열 키:

| 키 | 설명 |
|---|---|
| `k` | 행 객체의 값 키. 필드명처럼 짓는다 (`belnr`, `cost_r83`). 색 코드와 같은 `c1`~`c7` 이나 `_` 로 시작하는 이름은 쓰지 않는다 (`_cell: { c5: 'c5' }` 처럼 헷갈리고 `_` 키는 엔진이 쓴다) |
| `t` | 머리글 (한 줄) |
| `spec` | 스펙 ID 표시 때 머리글 옆에 나올 필드명이나 스펙 번호 |
| `key` | 키 열 (하늘색 바탕). 마지막 키 열 오른쪽에 경계선이 자동으로 생긴다 |
| `r` | 오른쪽 정렬 (금액, 수량) |
| `sum` | 합계 행에 자동 합계. 쉼표, 소수 자릿수, 뒤 마이너스(`1,000-`)를 그대로 따른다 |
| `ref` | 통화·단위 참조 열 키 (CFIELDNAME / QFIELDNAME). 예: 금액 열에 `ref: 'waers'`, 수량 열에 `ref: 'meins'`. 참조 값이 여러 개면 실제 ALV 처럼 합계 행이 값마다 한 줄씩 생기고 그 줄의 통화·단위가 채워진다. 통화가 섞인 금액에는 꼭 준다 |
| `note` | 열 설계 메모. 머리글에 번호가 붙고 창 위 메모 목록에 나온다 |
| `noZero` | 0 인 값을 빈칸으로 보인다 (필드 카탈로그 NO_ZERO). 합계가 0 이어도 빈칸. 데이터에서 0 을 지우지 말고 이 옵션을 쓴다 |
| `linkMsg` | 핫스팟을 누르면 나올 메시지. `{value}` 는 누른 셀 값. 예: `'오더 {value} 조회(VA03)로 이동합니다.'` |
| `linkGoto` | 핫스팟을 누르면 이동할 화면 ID (상세 화면을 `custom` 으로 만들었을 때) |
| `col` | 열 색 코드: `c1` 머리글색, `c3` 합계색, `c3i`, `c4` 키색, `c5` 양수색, `c5i`, `c6` 음수색, `c6i`, `c7` 그룹색, `c7i` (`i` 는 강조) |
| `link` | 핫스팟 (Signature·Quartz 파란 글자, Horizon 은 본문색에 밑줄) |
| `icon` | 값이 아이콘 이름 (예: `'s_tl_g'` 신호등) |
| `w` | 최소 폭. 필드 카탈로그 출력 길이(OUTPUTLEN)를 그대로 적는다. Horizon 은 실제 그리드처럼 열 폭 = 8.67px x 길이 + 28px 이 된다 |

행 키:

| 키 | 설명 |
|---|---|
| 열의 `k` 들 | 값. 문자열 그대로 표시한다 (천 단위 쉼표와 소수 자릿수까지 화면에 보일 모양대로 적는다) |
| `_cell` | 셀 색: `{ labst: 'c6' }`. 칠할 칸이 없는 행은 생략한다 |
| `_row` | 행 색 코드: `'c3'` 처럼 |
| `_children` | 하위 행 배열. 펼치기 열과 전체 펼치기/접기 버튼이 자동으로 생긴다. 펼치기 열은 실제 구현처럼 머리글 "+/-" 의 아이콘 핫스팟 열(ICON_EXPAND `b_expa` / ICON_COLLAPSE `b_cols`)이고, `expander: 'triangle'` 이면 ▸▾ 로 그린다 |
| `_open` | 처음부터 펼쳐 둘지 |

`_` 로 시작하는 키는 모두 선택이다.

색이 겹칠 때는 실제 ALV 와 같은 순서로 이긴다: 셀 색(`_cell`, CTAB) > 행 색(`_row`, 하위 행의 `childRow`, INFO) > 열 색(`col`, EMPHASIZE). 그래서 하위 행에서는 `childRow` 색이 열 색을 덮어 비용 열의 `c5` 같은 색이 보이지 않는다. 하위 행에서도 열 색을 보이려면 화면이나 보기에 `childKeepCol: true` 를 준다 (하위 행마다 `_cell` 을 줄 필요가 없다). 선택한 행은 선택 색이 셀 색까지 덮는다 (실제 화면과 대조하지 않은 동작, `calibration.md` 참고).

합계 행은 최상위 `rows` 만 더한다. `_children` 은 상위 행을 나눈 내역으로 보고 더하지 않는다. 하위 행만 있는 평면 보기는 `variants` 의 평면 `rows` 에서 따로 합계가 난다.

통화·단위가 섞여 합계 행이 여러 줄이면, 열마다 자기 `ref` 값별 합계를 위에서부터 채운다. 줄 순서는 통화·단위 키 순(EA, KG / EUR, USD)이다. 그래서 단위는 둘(EA, KG)인데 통화가 하나(KRW)면 금액 합계는 첫 줄(EA 줄)에만 나온다. 이 금액은 EA 몫이 아니라 전체 금액이다. 헷갈릴 수 있으니 화면 `note` 에 "합계 행은 열마다 따로 채운다" 처럼 적는다 (실제 ALV 배치와 대조하지 않음, `calibration.md`). `ref` 가 없는 열(원화 고정 금액, 건수 등)도 전체를 더해 첫 줄에만 나온다. 원화처럼 통화가 하나로 정해진 열은 화면에 통화 열을 따로 두지 않아도 된다 (필드 카탈로그 CURRENCY 고정과 같다). 열 머리글에 "(원화)" 처럼 통화를 적는다.

하위 행(`_children`)은 선택할 수 없고 핫스팟도 그려지지 않는다. 하위 행 단위로 고르거나 눌러야 하는 설계(예: 배분 행마다 전기)라면 평면 보기 `variants` 를 두고 거기서 선택·핫스팟을 보여 준다. 실제 구현도 ALV 트리나 평면 ALV 가 된다고 화면 `note` 에 적는다.

보기 전환 (예: 계층형 / 상세 리스트):

```js
variants: [
  { id: 'hier', label: '계층형', icon: 'b_tree', columns: [...], rows: [...], zebra: false, childRow: 'c2i' },
  { id: 'flat', label: '상세 리스트', icon: 'b_list', columns: [...], rows: [...] }
]
```

`variants` 가 있으면 화면의 `columns`/`rows` 대신 쓰인다. 보기마다 `totals`, `subtotalBy`, `message`, `title`, `zebra`, `childRow`(하위 행 색 코드, 기본 `c2i`, `c1`~`c7i` 모두 가능), `childKeepCol`, `toolbar`, `note`, `expander`, `expandIconOnly` 를 따로 줄 수 있고, 없으면 화면 값을 쓴다. 보기의 `note` 는 그 보기일 때 화면 메모 아래에 나온다. 화면의 `toolbar` 는 모든 보기에 나온다. 예: 계층 보기에는 "납품 생성", 평면 보기에는 "출고 확정" (예제 `assets/examples/ZSDR9100_시안.src.html`).

보기 전환 버튼 위치:

- 기본: ALV 툴바에 보기마다 눌림 버튼 (`label`, `icon`).
- `variantSwitch: 'apptb'` (화면에): GUI 상태(애플리케이션 툴바)에 토글 버튼 하나. 누를 때마다 다음 보기로 간다. 실제 프로그램에서 흔한 방식이다 (펑션 코드 MODE). 버튼 글자는 지금 보기의 `switchText` 또는 화면의 `switchText`(기본 "보기 전환"), 아이콘은 `switchIcon`(기본 `b_list`). 위치를 정하려면 `apptb` 배열에 `{ switch: true }` 를 그 자리에 넣는다 (없으면 맨 앞).
- 특정 보기에서 GUI 상태 버튼을 숨기려면 버튼에 `views: ['hier']` 처럼 보일 보기를 준다 (실제 `SET PF-STATUS ... EXCLUDING`). ALV 툴바 사용자 버튼에도 같은 `views` 가 된다.

전체 펼치기/접기 버튼: 기본 아이콘은 실제 SAP 아이콘 ICON_EXPAND_ALL(`b_aexp`) / ICON_COLLAPSE_ALL(`b_acom`) 이다. `expandText`, `collapseText` 로 글자를, `expandIcon`, `collapseIcon` 으로 아이콘을 바꾸고, `expandIconOnly: true` 면 글자 없이 아이콘과 툴팁만 둔다 (실제 구현에 흔한 모양). 화면이나 보기에 준다.

계층 데이터 하나로 두 보기를 만드는 방법 (원본 데이터 배열 `D` 에 하위 배열 `ch` 가 있을 때):

```js
const docFields = r => ({ belnr: r.belnr, waers: r.waers /* 문서 공통 열 */ });
variants: [
  { id: 'hier', label: '계층형', icon: 'b_tree', zebra: false, columns: COLS_HIER,
    rows: D.map(r => Object.assign(docFields(r), { amt: r.amt, _open: r.id === 1,
      _children: r.ch.map(c => ({ artnr: c.artnr, amt: c.amt })) })) },
  { id: 'flat', label: '상세 리스트', icon: 'b_list', columns: COLS_FLAT,
    rows: D.flatMap(r => r.ch.map(c => Object.assign(docFields(r), { artnr: c.artnr, amt: c.amt }))) }
]
```

## 5. 사용자 정의 화면

```js
{ id: 'detail', label: '상세', type: 'custom', title: '전표 상세',
  html: '<div class="sgk-block"><div class="sgk-block-head">헤더</div><div class="sgk-block-body">...</div></div>' }
```

`html` 은 `.sgk-content` 안에 그대로 들어간다. `sgk-row`, `sgk-label`, `sgk-input`, `sgk-grid` 같은 키트 클래스(`assets/sapgui-base.css`)를 쓰면 테마를 따라간다. 아이콘은 `<span class="sgk-ic" data-ic="b_save"></span>` 로 쓴다.

## 6. 버튼 정의

`apptb`, `toolbar`, `footer` 의 항목 형식은 같다.

| 키 | 설명 |
|---|---|
| `text` | 버튼 글자 |
| `icon` | 아이콘 이름 |
| `iconOnly` | 글자 없이 아이콘만 |
| `tip` | 마우스를 올렸을 때 설명 |
| `msg` | 누르면 상태표시줄(Quartz·Horizon 은 하단 상자)에 나올 메시지. `{n}` 은 선택한 행 수 |
| `msgIcon` | 메시지 아이콘 (기본 `s_okay`) |
| `needSel` | 행을 선택해야 하는 기능이면 `true`. 선택이 없으면 `warn` 을 경고로 띄운다 |
| `warn` | 선택이 없을 때 경고 문구 |
| `goto` | 누르면 이동할 화면 ID |
| `emph` | (`footer` 전용) 강조 버튼 |
| `views` | 이 보기들(variants id)에서만 보인다 |
| `note` | 버튼 설계 메모. 버튼 옆에 번호가 붙고 메모 목록에 나온다. 전기 키, BAPI, 로그 테이블 같은 긴 처리 설명은 화면 `note` 대신 여기에 |
| `confirm` | 확인 팝업 (POPUP_TO_CONFIRM): `{ title, text, yes, no, cancel, icon, note }`. `text` 의 `{n}` 은 선택 행 수. 기본 버튼 Yes / No / Cancel (`cancel: false` 면 Cancel 없음) |
| `values` | 값 입력 팝업 (POPUP_GET_VALUES): `{ title, fields: [{ label, value, len, req }], note }`. 계속(✓) / 취소(✗) |
| `result` | 처리가 끝난 뒤 띄울 ALV 팝업 (REUSE_ALV_GRID_DISPLAY 팝업): `{ title, columns, rows, note }`. 열과 행 형식은 ALV 화면과 같다 |
| `popup` | 누르면 바로 띄울 ALV 팝업 (예: 전기 이력). 형식은 `result` 와 같다 |
| `cancelMsg` | 팝업에서 아니오·취소를 눌렀을 때 상태 메시지 |

버튼을 누르면 `needSel` 검사 → `confirm` → `values` → `msg`·`goto` → `result` 순서로 진행한다. 팝업은 실제 화면과 대조하지 않은 근사 모양이다 (`calibration.md`). 예:

```js
{ text: '전기', icon: 'b_exec', needSel: true, warn: '전기할 행을 선택하세요.',
  confirm: { title: 'Cost Allocation Posting', text: 'Selected {n} payment doc(s). Post cost allocation?' },
  msg: 'Posting complete: Success {n} case(s), Failed 0',
  result: { title: 'Processing Result', columns: [ { k: 'st', t: 'Status', icon: true }, { k: 'doc', t: 'Result Doc.' }, { k: 'm', t: 'Message' } ],
            rows: [ { st: 's_ledg', doc: '1800000123', m: 'Posted' } ] } }
```

## 7. 주소 매개변수

| 매개변수 | 효과 |
|---|---|
| `?theme=quartz` | 테마 지정 (`signature`, `quartz`, `horizon`) |
| `?view=alv` | 처음 보일 화면 (`flow` 도 가능) |
| `?spec=1` | 스펙 ID 표시 켜기 |
| `?wide=1` | 창 최대 폭(1440px) 제한 해제 |
| `?variant=flat` | ALV 보기 지정 (`variantSwitch: 'apptb'` 토글로 바뀌는 보기도 같다) |
| `?expand=all` | 하위 행 모두 펼치기 |
| `?select=0,2` | 해당 순번 행 선택. 순번은 지금 보기(`variant`)에서 체크박스 필터를 거친 뒤 보이는 최상위 행 기준, 0부터. 하위 행은 세지 않는다 |
| `?press=전표기표` | 그 글자(또는 `tip`)의 버튼을 누른 상태로 열기. 팝업이 있으면 첫 팝업이 뜬 상태 |
| `?answer=yes,yes` | 떠 있는 팝업에 차례로 답한다 (`yes` 예·계속, `no` 아니오·취소). 예: `press=전기&answer=yes` 는 확인 팝업에서 예를 누른 뒤 (결과 팝업까지) || `?link=0,vbeln` | 0번 행의 `vbeln` 열 핫스팟을 누른 상태로 열기 (열은 `k` 또는 순번). `linkMsg` 메시지가 나오거나 `linkGoto` 화면으로 간다 |
| `?radio=P_DET` | (선택화면) `field` 가 `P_DET` 인 라디오 항목을 고른다. 쉼표로 여러 그룹 |
| `?check=P_ZERO` / `?uncheck=P_ZERO` | (선택화면) 체크박스 켜기 / 끄기 |
| `?run=1` | (선택화면) 위 값으로 실행(F8)해서 `runTo` 화면을 연다. 그 뒤 ALV 매개변수도 이어서 적용된다 |

`variant` 부터 아래는 `render_check.py --state "이름:..."` 으로 상호작용 뒤 화면을 찍을 때 쓴다. `--state` 는 여러 번 줄 수 있다. 예: `--views sel --state "sum:radio=P_SUM&run=1" --state "det:radio=P_DET&check=P_EXDLV&run=1&select=0"`. `run=1` 이면 파일 이름은 실행해서 넘어간 화면 ID 로 지어진다.
