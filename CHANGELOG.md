# Changelog

All notable changes to **MZC-SAP** will be documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [SemVer](https://semver.org/spec/v2.0.0.html).

## [0.18.0] — 2026-12-18

### Added — create-program: 수정·저장 가능한 ALV 템플릿과 함수·RFC 템플릿

템플릿 경로가 다루는 유형이 셋으로 늘었다. 새 템플릿 둘은 S/4HANA 2023 의 로컬 패키지에서 만들어 검증했다.

- **`skills/create-program/templates/alv_edit/`**: 수정·저장 가능한 ALV `ZMZCR_ALV_ED`. 조회 템플릿과 같은 클래스 세 개
  구성에 조회·변경 모드 전환, 테이블 잠금, 입력 점검, 저장을 더했다. 읽은 상태와 화면의 줄을 비교해 추가, 변경, 삭제를
  가르므로 줄마다 상태 표시를 두지 않는다. 단위 테스트 11개, 예제 테이블 `ZMZCT_MATMEMO` 의 정의, 화면·GUI 상태·텍스트 풀과
  시험용 자료를 만드는 `ZMZCR_ALV_EDGEN` 을 함께 넣었다.
- **`skills/create-program/templates/function_rfc/`**: 원격 호출 가능 함수 모듈 두 개(읽기, 저장)와 전역 클래스
  `ZCL_MZC_MATMEMO`. 함수 모듈은 클래스를 부르는 한 문장이고 권한, 잠금, 입력 점검, 저장, 메시지는 클래스에 있다. 표 형태의
  자료는 테이블 타입으로 주고받고 결과는 `BAPIRET2_T` 로 돌려준다. 단위 테스트 14개, 호출 예제 `ZMZCR_RFC_CALL`, 도구로 만들
  수 없는 테이블 타입·원격 호출 속성·클래스 텍스트 풀을 만드는 `ZMZCR_RFC_GEN` 을 함께 넣었다.
- **`skills/create-program/template-path.md`**, **`templates/README.md`**, **`SKILL.md`** 의 `<Template_First>`: 대상 유형에
  두 템플릿을 더하고 유형별로 확인할 것, 소스 규칙, 올리는 순서, 검증 방법을 나눠 적었다.

### Changed — create-program: 조회 템플릿의 열 너비와 검증 범위

- `alv_report`, `alv_report_form` 의 레이아웃 값을 `cwidth_opt = 'X'` 에서 `'A'` 로 바꿨다. `'X'` 는 처음 한 번만 열 너비를
  내용에 맞춰서 새로 고친 뒤 더 긴 값이 들어오면 잘린다. `'A'` 는 새로 고칠 때마다 다시 맞춘다.
- `alv_report` 에서 "확인 전"이던 화면 조작(핫스폿 이동, 두 번 누르기 팝업, 툴바 버튼, 새로 고침, 뒤로 가기), 한국어 로그온의
  텍스트, 백그라운드 작업을 SAP GUI 에서 확인한 것으로 고쳤다. FORM 참고판의 화면은 여전히 확인 전이다.

검증: 수정·저장 템플릿은 활성화 대조, ATC `S4HANA_READINESS_2023` 지적 0건, 단위 테스트 11개, GUI 없는 실행을 통과했고
SAP GUI 에서 선택 화면, 조회·변경 모드 전환, 값을 고쳐 저장하는 것까지 확인했다. 다른 세션과의 잠금, 줄 추가와 삭제, 오류
목록, 확인 팝업을 포함한 화면 조작 12가지와 한국어 로그온의 텍스트, 백그라운드 작업은 확인하지 못했다. 함수·RFC 템플릿은
활성화 대조, 단위 테스트 14개, 목적지 `NONE` 으로 실제로 부른 왕복 7건을 통과했다. 준비도 ATC 는 클래스와 프로그램이 0건이고
함수 그룹에는 확인 주석으로 끌 수 없는 알림 3건(RFC 파라미터에 있는 자재 번호의 길이)이 남는다. 다른 시스템에서의 호출,
권한 없는 사용자, 한국어 로그온의 메시지, 많은 건수는 확인하지 못했다.

## [0.17.0] — 2026-12-18

### Added — create-program: 검증된 템플릿에서 시작하는 경로

ALV 조회 리포트는 인터뷰와 스펙 단계를 거치지 않고 시스템에서 검증한 뼈대 소스에서 시작한다. 구조는 템플릿에서 가져오고 이름과
조회 로직만 바꾼다.

- **`skills/create-program/template-path.md`**: 템플릿 경로의 절차. 확인할 항목, 소스 작성 규칙, MCP 로 올리는 순서,
  화면·GUI 상태·텍스트를 만드는 세 가지 방법, 검증 표(활성화 대조, 준비도 ATC, 단위 테스트, GUI 없는 실행)를 담았다.
- **`skills/create-program/templates/alv_report/`**: 기본 템플릿 `ZMZCR_ALV_OO`. 로컬 클래스 세 개(`lcl_data` 조회,
  `lcl_view` 화면, `lcl_app` 흐름)로 나눴고 전역 변수는 세 개다. PBO·PAI 모듈은 메서드 호출 한 줄이고 조회 클래스에 단위
  테스트 6개가 붙어 있다. 화면 0100, GUI 상태, 텍스트 풀을 만드는 `ZMZCR_ALV_GEN` 을 함께 넣었다.
- **`skills/create-program/templates/alv_report_form/`**: 같은 기능을 FORM 으로 짠 참고판 `ZMZCR_ALV`. 기존 프로그램을
  읽거나 고칠 때 본다.
- **`skills/create-program/templates/tools/zmzcr_worklist_fix.prog.abap`**: 저장한 비활성 버전이 비활성 오브젝트 목록에
  등록되지 않아 활성화가 메시지 없이 실패할 때 쓰는 복구 프로그램.
- **`skills/create-program/SKILL.md`**: `<Template_First>` 를 넣어 템플릿이 있는 유형은 Phase 0–8 보다 먼저 템플릿 경로로
  보낸다. 템플릿이 없는 유형은 기존 절차 그대로다.

검증: S/4HANA 2023 의 로컬 패키지에서 프로그램과 인클루드 7개를 활성화하고 `REPOSRC`, `DWINACTIV` 로 대조했다.
ATC `S4HANA_READINESS_2023` 지적 0건, 단위 테스트 6개 통과(기대값을 일부러 틀리게 넣어 실패가 잡히는 것도 확인), GUI 없는
실행 정상 종료, SAP GUI 에서 선택 화면과 그리드 표시를 확인했다. 핫스폿 이동, 팝업, 새로 고침 같은 화면 조작과 백그라운드
작업은 확인하지 못했다.

수정·저장 가능한 ALV 템플릿은 준비 중이라 이번 판에 넣지 않았다.

## [0.16.2] — 2026-12-18

### Changed — 스킬 이름 `sap-doctor` 를 `check` 로

점검 스킬을 `/mzc-sap:check` 로 부른다. 폴더는 `skills/check/` 이고 문서, 스크립트 안내 문구, 테스트의 스킬 목록을 같이 바꿨다.
`/mzc-sap:setup check` 로도 들어갈 수 있고 예전 인자 `doctor` 도 받는다.

### Changed — plan-to-spec: 기본 FD 템플릿을 스킬에 넣고 상대 경로로 읽기

`fd-skeleton.py` 의 `TPL` 이 개인 PC 의 절대 경로여서 다른 PC 에서는 빌더가 멈췄다.

- **`assets/FD_Template_ProgramSpec.xlsx`**: 서식만 든 기본 템플릿을 스킬에 넣었다. 시트는 `0.표지`, `1. 개요`, `3_테이블 목록`,
  `4. 개발 시 테스트 Data`, `(Opt.) ※유의사항` 다섯 개다. 예시 시트, 예시 값, 표지 로고, 외부 링크는 없다.
- **`fd-skeleton.py`**: `find_template()` 이 환경 변수 `MZC_SAP_FD_TEMPLATE`, 프로젝트의 `.mzc-sap/templates/`, 스킬의 `assets/`
  순서로 찾는다. 프로젝트 폴더에 `FD_Template_ProgramSpec_<이름>.xlsx` 가 있으면 기본 템플릿보다 먼저 쓴다.
- **`workflow-steps.md`, `SKILL.md`**: 프로젝트에 템플릿이 없으면 스킬의 기본 템플릿을 `.mzc-sap/templates/` 로 복사하는 절차를
  넣고 개인 PC 경로를 가리키던 예시 두 줄을 뺐다.

검증: 같은 빌더를 원래 프로젝트 템플릿과 기본 템플릿으로 각각 실행해 공통 시트 7개의 셀 52,240개를 대조했고 값과 서식 차이가
없었다.

### Changed — 설치: MCP 서버를 플러그인에 포함

- MCP 서버(`vendor/abap-mcp-adt`)의 소스와 빌드 결과물을 저장소에 넣었다. `scripts/build-mcp-server.mjs` 는 서버를 받지 않고
  실행에 필요한 npm 패키지만 설치한다.
- 서버 `package.json` 에서 `pino`, `pino-pretty` 의 개발용 중복 선언을 지웠다. 실행용만 설치할 때 두 패키지가 빠져 서버가 뜨지
  않았다.
- **`README.md`**: 설치 순서와, Claude Code 가 읽고 그대로 실행하는 "Claude 용 설치 절차"를 넣었다.
- 설치 문서의 마켓플레이스 주소를 HTTPS 전체로 바꿨다. 줄인 꼴은 SSH 로 받으려 해서 SSH 키가 없는 PC 에서 실패한다.

## [0.16.1] — 2026-12-17

### Changed — plan-to-spec: DDIC 생성 STEP 에 SE11 입력값 표

개발 요청서를 보며 SE11 에서 도메인, 데이터 엘리먼트, 테이블을 만들 때 화면이 요구하는 값(설명, 필드 레이블, 통화·수량 참조)이
문서에 없어 개발자가 작성자에게 되물어야 했다. 3장 B. Input 의 DDIC 생성 STEP 에 이 값을 표로 적도록 사양과 스켈레톤을 고쳤다.

- **`fd-funcspec.md`**: §7.3 을 새로 넣었다. 도메인 표(Data Type, No. Characters, Output Length, 언어별 Short Description),
  도메인 고정값 표(값마다 설명), 데이터 엘리먼트 표(Short Description 과 필드 레이블 Short·Medium·Long·Heading, 언어별 줄),
  Currency/Quantity Fields 표(CURR·QUAN 필드별 Reference table 과 Ref. field)의 열 구성과 규칙이다. §7.2 에는 Fields 그리드의
  마지막 열 이름을 `Meaning` 으로 두는 규칙을 더했다. SE11 의 Short Description 칸에는 데이터 엘리먼트 설명이 자동으로 나오므로
  이 열이 입력값으로 읽히지 않게 했다.
- **`fd-skeleton.py`**: STEP 2 "도메인 · 데이터 엘리먼트 생성"을 새로 두고 표 세 개의 예시를 넣었다. 테이블 STEP 은 STEP 3 이
  됐고 그리드에 CURR, QUAN, CUKY, UNIT 예시 행과 Currency/Quantity Fields 입력값 표가 붙는다. 도우미 함수와 서식 상수는
  그대로다.
- **`workflow-steps.md`**: 완전성 게이트에 9번(새 도메인·데이터 엘리먼트마다 설명과 레이블)과 10번(CURR·QUAN 필드마다 참조
  테이블과 참조 필드)을 더했다.

## [0.16.0] — 2026-12-15

### Changed — plan-to-spec: SAP GUI Quartz 계열 서식과 화면 그림

개발 요청서(Program Spec) Excel 의 색과 셀로 그린 화면이 실제 SAP 화면과 달라 보여 문서 서식을 바꿨다. 선택화면, 결과 화면,
팝업은 `sapgui-mockup` 시안을 Quartz 테마로 뽑은 그림으로 넣고 문서 틀은 같은 테마의 색으로 맞춘다.

- **`fd-skeleton.py`**: 서식 상수와 도우미 함수를 모두 담은 스켈레톤으로 다시 썼다. 복사해 `[FILL]` 만 채우면 새 서식 문서가
  나온다. 장 머리는 남색 띠(`354A5F`), 절 머리는 남색 굵은 글자와 밑줄, 표 머리는 옅은 남색(`D9E1EA`)에 남색 글자와 아래 선,
  설계 주석만 빨강(`BB0000`)이다. `shot()` 이 화면 그림을 넣고 `callouts()` 가 그림 안 번호에 대응하는 주석 표를 만든다.
  SE11·SE37 패널(`screen_open()`, `field()`, `tabs()`, `grid()`, `screen_close()`)은 필드 이름을 복사할 수 있게 셀로 두고 색만
  Quartz 에 맞췄다. `restore_cover_images()` 는 openpyxl 이 빠뜨리는 템플릿 표지 그림을 본문 그림과 겹치지 않게 다시 붙인다.
- **`fd-funcspec.md`**: 5장(서식 시그니처)을 요소별 표로 다시 쓰고 7장을 "화면 표현"으로 바꿨다. 화면은 시안 그림과 번호
  주석·컬럼 표로, DDIC 정의 화면은 셀 패널로 그린다는 규칙과 캡처 순서(시안 묶기, 캡처, 빌더)를 적었다. 옛 패널 규칙(마지막 열
  `FFF2CC`, 패널 선 없음)은 없앴다.
- **`workflow-steps.md`**: Step 4 에 화면 그림 준비와 눈으로 하는 확인을 넣고 완전성 게이트에 화면 표현 항목을 더했다.
- **`SKILL.md`**: 서식의 기준을 스켈레톤으로 바꾸고 새 서식 예제를 적었다. 입력 감지에 화면 시안 HTML 을 더했다.

### Added — sapgui-mockup: `scripts/capture_screens.py`

시안(단일 HTML)에서 문서용 화면 그림을 뽑는 스크립트다. 조작 막대와 메모 상자를 숨기고 SAP 창이나 팝업만 잘라 2배 해상도
PNG 로 저장한다. `--shot 이름 "매개변수" [요소]` 로 화면과 상태를 고르고 `--height 화면ID=px` 로 창 높이를 내용에 맞춘다.
`spec=1` 이면 메모 번호를 빨간 원으로 그리고 메모 목록을 번호 순서로 출력한다. `--pre-js` 는 시안에 없는 상태(확인 팝업 같은
것)를 그림용으로만 만들 때 쓴다. 창 폭을 고정해 위치를 재는 실행과 찍는 실행의 폭이 달라 가장자리가 잘리는 일을 막았다.

## [0.15.0] — 2026-12-11

### Added — sapgui-mockup: SAP Horizon 테마 (SAP GUI 8.10)

SAP GUI 8.10 에 들어온 Horizon 테마를 세 번째 테마로 넣었다. 색, 모서리, 글자 크기는 설치본의 `Theming\Base\Horizon.h` 값을 쓰고
배치는 S4H 를 Horizon 으로 띄운 실제 화면(선택화면, 다중 선택 창, 전체 화면 ALV, 행 선택, 오류 메시지)에 맞췄다. 같은 화면을
키트로 그려 150% 로 찍어 견주면 글자, 아이콘, 선 위치가 대부분 1~2px 안에서 맞는다.

- **`assets/horizon.css`**(신규): 실측값은 다이나프로 1칸 10px, 입력 높이 26px, 범위 입력 칸 위치(입력 33, "to" 52, 두 번째 입력 58,
  다중 선택 77), 한국어 Windows 의 고정폭 돋움체 입력 글자, 한글 화면 제목 21.5px, ALV 열 폭(8.67px x 출력 길이 + 28px), ALV
  머리글과 메시지 줄의 한글 0.75 배, 한 가지 파랑(`#0064D9`) 툴바 아이콘, 표 안 초록 `#256F3A`, ALV 행 사이 진한 점선이다.
- **엔진**: ALV `fullscreen: true` 면 표준 기능을 애플리케이션 툴바에 그린다. 선택화면 `variants: false`(변형 가져오기 단추
  없음)와 숫자 입력 `num: true`(오른쪽 정렬)를 더했다. 테마 전용 표시 클래스 `.sgk-only-h`, `.sgk-not-h` 를 더하고 아이콘 조각에
  원래 색을 `data-c` 로 달아 테마가 의미색을 바꿀 수 있게 했다.
- **Quartz**: 입력 글자를 실제 Quartz 캡처와 같은 돋움체로 바꿨다.
- **스크립트**: `build_single.py` 가 `horizon.css` 를 함께 넣고 `render_check.py` 는 기본으로 세 테마를 찍는다.
- **문서**: `references/calibration.md` 5장에 출처, 실측값, 아직 대조하지 못한 항목(컨테이너 ALV 툴바, 확인 팝업, 합계·소계,
  경고 색)과 다시 맞추는 방법을 적었다. `config.md`, `design-rules.md`, `icons.md`, `SKILL.md` 도 맞췄다.

## [0.14.0] — 2026-11-26

### Added — design-lead: 컨설턴트 없이 회의록·요청에서 설계와 구현까지 이끄는 스킬

회의록, 미팅 메모, 요청에서 출발해 설계, 로직 구현, 검증까지 가는 일하는 방식을 스킬로 만들었다. 업무 규칙은 사용자와 현업이
정하고 스킬은 안건 정리, 사실 확인, 대안과 추천 제시, 설계와 소스 작성을 맡는다.

- **`skills/design-lead/SKILL.md`** — 원칙 여섯 가지(확정된 것만 요구, 사실은 시스템에서 확인, 문서에 없는 값을 만들지 않음,
  규모에 맞게, 답변은 다음 한 걸음만큼, 기록은 결정 중심), 규모 판단(작은 변경은 답 하나로 끝냄), 여섯 단계(안건으로 나누기 →
  요구 확정 → 사실 확인 → 설계 → 구현 → 검증). 회의록을 받으면 안건 표(구분: 이 개발 / 다른 프로그램·모듈의 처리 / 업무 조치,
  상태: 확정 / 합의 / 논의 중 / 아이디어)를 보이고 합의 안건은 묶어 한 번에 확정받는다. 설계 초안과 기록 파일은 확정 뒤에 만든다.
- **`references/intake.md`** — 안건으로 나누는 방법, 구분과 상태의 기준, 첫 답변의 출력 예, 질문 묶는 법.
- **`references/fact-check.md`** — 사실 확인 항목(채움 비율, 행 유형별 저장 방식, 양쪽 문서의 연결, 범위, 키 형식)과 조회 도구의
  주의점.
- **`references/delivery.md`** — 화면 제약(ALV 제목 70자 등), ABAP 구문 함정, 전달 형식(SE38·SE37), 검증 방법, 이관 점검.
- **`references/cases.md`** — 실제 개발에서 있었던 오판 사례를 상황별로 정리했다(문서 번호와 수치는 설명용).
- **`assets/records/`** — 안건·결정·확인·문제 기록 틀.
- **`evals/`** — 시험 과제 세 개(회의 녹취로 설계 진행, 열 하나 추가, 진행 중 결정 변경).

### Changed — sap-guide-docx: 일하는 순서 중심 구성, 캡처 안내, 번호 표시 도구

- **`references/writing-rules.md`** — 독자를 먼저 정하기(현업 사용자 / 운영 담당자), 기능 장의 두 층(사용 순서·번호 그림·읽는 예가
  앞, 판정 흐름·열 표·결과 전체가 뒤), 길잡이와 색인, 화면 조작어(버튼·클릭·다운로드), 영문 항목의 한국어 병기, 사실 대조(동작
  서술은 소스의 조건으로), 독자 과제 검토를 더했다.
- **`references/capture-guide.md`**(신규) — 캡처를 부탁할 때 적는 항목(보기, 조회 조건, 화면 상태, 보여야 하는 열, 선택 표시, 팝업
  위치), 잘라 넣기, 번호 표시 절차, 다시 찍었을 때 할 일.
- **`scripts/annotate_shot.py`**(신규) — `draw` 는 원본 픽셀 좌표의 영역 JSON 으로 빨간 테두리와 번호 원을 그리고 원고의 crop 과
  같은 범위의 미리보기를 만든다. `scan` 은 머리글 줄의 띠에서 열·행 구분선의 좌표를 찾는다.
- **`SKILL.md`** — 쓰기 전에 독자와 기준 소스를 정하는 단계, 검토 순서(독자 과제 → 사실 대조 → 문장), 절 제목과 표의 첫 행만 쪽
  끝에 걸릴 때의 쪽 나눔, 빌드 문제 네 가지(`--reset-widths`, 셸 위치, Word 에 열린 사본, 겹친 빌드).
- **`references/md-syntax.md`** — `<!-- pagebreak -->` 를 절 앞에 쓰는 경우.
- **`scripts/lint_md.py`** — 번역투 화면 조작어(단추, 내려받, 기능 키, 처음 값)를 짚는다. "결과 화면 읽기" 같은 명사형 제목은
  구어체로 보지 않는다.

검증: design-lead 는 시험 과제 세 개를 스킬을 쓴 경우와 쓰지 않은 경우로 돌렸다. 스킬 쪽 답변은 23~40줄, 125~229초였고 스킬
없이는 40~51줄, 186~395초였다. 차이가 가장 큰 것은 회의 녹취 과제로, 스킬 없이는 확정 전에 설계 초안을 만들었다.
`annotate_shot.py draw` 는 앞서 쓰던 도구로 만든 그림과 픽셀 단위로 같은 결과를 냈다. sap-guide-docx 의 규칙 변경은 시험 과제로
돌리지 않았다.

## [0.13.1] — 2026-11-20

### Fixed — sap-guide-docx: 표 뒤 소개 문장 때문에 앞 표가 쪽 끝에서 끊기던 문제

- **`scripts/md2docx.js`** — 표 바로 뒤의 두 줄 이하 문단을 표의 보충 설명으로 보고 표 마지막 행과 묶던 규칙에 예외를 더했다.
  그 문단 다음이 목록·표·코드·그림이면 다음 블록의 소개 문단으로 보고 앞 표와 묶지 않는다. 전에는 "앞 표 마지막 두 행 + 소개
  문단 + 다음 표(4행 이하는 통째)"가 한 덩어리가 되어, 쪽 끝에 몇 cm 가 남아도 앞 표의 마지막 두 행만 다음 쪽으로 넘어갔다.
  표의 마지막 두 행끼리 묶는 규칙은 그대로라 마지막 행 하나만 넘어가는 일은 계속 막힌다.

### Added — sap-guide-docx: 좌우 자르기, JPEG 그림, 표지 작성자

- **`scripts/build.py`** — 스크린샷 괄호의 `hcrop=0.05-0.60` 으로 왼쪽·오른쪽을 자른다(`crop` 과 같은 형식). 넓은 창 캡처에서
  설명할 부분만 남길 때 쓴다. 자를 때 크기를 바꾸지 않고, 원본이 JPEG 면 JPEG 로 저장한다.
- **`scripts/md2docx.js`** — JPEG 그림을 그대로 넣는다(SOF 마커에서 크기를 읽음). 크기를 바꾼 PNG 는 Word 가 PDF 로 바꿀 때
  JPEG 로 다시 압축해 흐려지므로 원본이 JPEG 인 그림은 .jpg 그대로 쓴다. 머리말 `author:` 가 있으면 표지 문서 버전 아래에
  "작성자: …" 줄을 넣고 문서 속성 작성자에도 쓴다.
- **`references/md-syntax.md`** — `author:` 머리말, `hcrop=` 옵션, 캡처를 다시 그리지 않는 이유를 적었다.

검증: ZCMR0120 사용자 안내서 원고(표 100개)로 옛·새 `md2docx.js` 를 각각 돌려 비교했다. 마지막 행이 다음 블록과 묶인 표가
55개에서 34개로 줄었고, 줄어든 21개는 원고에서 "표 → 짧은 소개 문단 → 표·목록" 순서로 된 곳과 같다. `hcrop` 은
ZCMR0120 안내서의 선택화면 캡처에 쓰고 있다.

## [0.13.0] — 2026-11-02

### Added — sapgui-mockup: 실제 SAP GUI 화면 모양의 개발 전 화면 시안(HTML) 스킬

개인 스킬(`~/.claude/skills/sapgui-mockup`, 2026-10-21~23 작성)로만 쓰던 SAP GUI 화면 시안 스킬을 플러그인으로 옮겼다. 그 PC 에만
있고 git 관리 밖이라 다른 PC 에서는 쓸 수 없었다. 파일 내용은 그대로 두고 SKILL.md 머리에 `mzc-sap:` 접두어와 `level: 2` 만 더했다.

- **`skills/sapgui-mockup/SKILL.md`** — 입력(스펙 문서, 기존 HTML 시안, 말로 한 설명)에서 화면 정보 정리 → `MOCK` 설정 작성 →
  단일 HTML 빌드와 PNG 점검 → 보고의 4단계. 화면 규칙(다이나프로 칸 배치, DDIC 길이, ALV 색 코드만 사용, 한 줄 머리글,
  GUI 상태와 ALV 툴바 버튼 구분, 버튼별 확인·값 입력·결과 팝업, 설계 메모는 SAP 화면 밖).
- **`assets/`** — 엔진(`sapgui-mock.js`, `sapgui-kit.js`), Signature·Quartz 테마 CSS(SAP GUI 8.00 SapRm.dll 테마 리소스와 S4H
  화면 스크린샷 실측값), 아이콘 대응표(`sapgui-icons.js`), 편집용 템플릿(`template.src.html`), 설정을 거의 다 쓴 예제
  (`examples/ZSDR9100_시안.src.html`).
- **`scripts/`** — `build_single.py`(키트를 넣은 단일 HTML), `render_check.py`(headless Chrome/Edge 로 테마·화면·상태별 PNG,
  `--wide`·`--spec`·`--flow`·`--all`·`--state`), `find_icon.py`(뜻, ABAP 아이콘 상수, 리소스 설명으로 아이콘 이름 찾기).
- **`references/`** — `config.md`(MOCK 형식 전체), `design-rules.md`(화면 규칙 근거와 기존 시안 변환표), `icons.md`,
  `calibration.md`(값의 출처와 다시 맞추는 방법).
- **`tests/validation/skills.test.ts`** — 스킬 목록에 `sapgui-mockup` 추가.

실행 조건은 Windows, SAP GUI 8.00 글꼴(72, SAPGUI-icons 등), Chrome 또는 Edge 다. 키트에 SAP 테마 리소스에서 뽑은 값과 로고가
들어 있어 사내 시안용으로만 쓴다(SKILL.md 사용 범위).

검증: 플러그인 경로의 스크립트로 예제 ZSDR9100 을 빌드(156 KB)하고 `render_check.py` 로 두 테마 × 3화면 PNG 6장을 찍었다.
엔진 오류 없음, 아이콘 이름 모두 확인됨.

## [0.12.0] — 2026-11-02

### Added — sap-diagram: SAP 공식 프로세스 흐름도 모양의 다이어그램 스킬(JSON → SVG·PNG)

ZCMR0100 매뉴얼 1.2절의 업무 흐름 그림을 세션마다 Python 으로 SVG 를 손으로 조립해 왔다. 색이 자체 팔레트라 SAP 문서
느낌이 나지 않았고 같은 그림을 다시 만들 수 없었다. SAP for Me 의 SAP Signavio Process Navigator 솔루션 프로세스 흐름도
(BD9 Sell from Stock, J45 Procurement of Direct Materials, J59 Accounts Receivable)의 SVG 내보내기에서 색·도형·선·글꼴 값을
뽑아 스킬로 굳혔다.

- **`skills/sap-diagram/SKILL.md`** — 언제 쓰는지, 정의 파일 뼈대, 정리 → 정의 → 그리기 → 확인 → 문서 삽입의 5단계,
  그릴 때 지키는 것(색으로 모듈 구분 안 함, 굵은 글씨 없음, 레인은 역할, 번호 ①, 영문 SAP 용어 + 괄호 한국어).
- **`scripts/sap_diagram.py`** — 레인·단계 머리글·상자(활동, 서브프로세스, 시작·시간·끝 이벤트, 병렬·택일 분기, 주석,
  외부 참여자)·선(순서, 메시지, 주석 연결)·풀 아래 띠·범례를 `lane`+`col`+`row` 만으로 자동 배치한다. 괄호 묶음을 지키는
  줄바꿈, 글 양에 따른 상자 높이, 세로 캡션 길이만큼 레인 확장, SAP 관례의 선 경로(오른쪽으로 나가 열 사이에서 꺾고 왼쪽으로
  들어감, 분기는 내려간 뒤 꺾음)와 `exit`·`enter`·`exit_off`·`jog`·`lift`·`via` 보정, 선 겹침용 흰 테두리, 원고 폭 기준
  글자 pt 경고, headless Chrome 2배 PNG(`--png`, `--chrome`, `CHROME_PATH`).
- **`references/sap-style.md`** — 색 hex, 도형 크기와 모서리, 선 굵기·화살촉·점선, 글꼴(72, 12px 한 가지, 굵기 없음),
  이름·번호 표기 관례, 앱 화면 렌더링과의 차이, 문서용으로 더한 요소(단계 머리글·띠·범례)의 색 선택 근거.
- **`references/input-format.md`** — 정의 파일 필드 전체와 배치 계산.
- **`references/example_basic.json`**(모든 요소를 쓴 수주 처리), **`references/example_zcmr0100.json`**(단계 머리글·두 행
  레인·띠·범례를 쓴 리포트 범위 그림).
- **`skills/sap-guide-docx/SKILL.md`** — 레인형 업무 흐름은 sap-diagram 으로 안내(`swimlane_example.py`는 이전 방식 예시로 남김).
- **`tests/validation/skills.test.ts`** — 스킬 목록에 `sap-diagram` 추가.

검증: ZCMR0100 공임 프로세스 스윔레인(레인 3, 단계 5, 상자 10, 선 11, 띠 4)을 정의 파일 하나로 다시 그려 기존 그림과 나란히
비교했다. 원고 폭 640px 에서 글자 7.3pt.

## [0.11.2] — 2026-10-21

### Changed — sap-guide-docx: 판정 신호등을 SAP GUI 모양의 색 기호로 출력

ZCMR0100 매뉴얼 검토에서 "수량 차이(확인)"처럼 사유 뒤 괄호로 적은 판정이 주석으로 읽힌다는 의견이 나와, 판정을
리포트 화면의 상태 아이콘과 같은 신호등으로 적기로 했다. 원고에 이모지를 그대로 두면 Word 의 PDF·인쇄에서 흑백
동그라미가 되어 색으로 구분되지 않는다.

- **`skills/sap-guide-docx/scripts/md2docx.js`** — 원고의 🔴 🟡 🟢 를 SAP GUI(Signature 테마) 신호등과 같은 모양의
  특수문자로 바꿔 색을 입힌다. 빨강 ●(`E02020`), 노랑 ▲(`F0B400`), 초록 ■(`1E9E3C`). 세 기호의 크기를 맞추려고
  맑은 고딕으로 쓴다(Arial 의 ●는 ▲·■보다 작다). 문장과 표 칸 어디서나 쓸 수 있다.
- **`references/md-syntax.md`** — 문장 안 문법에 판정 신호등 추가.
- **`references/writing-rules.md`** — 이모지 금지 규칙에 판정 신호등 예외 추가.

## [0.11.1] — 2026-10-21

### Changed — plan-to-spec: SAP 화면 목업 그리드 마감 규칙 명문화

2026-09-15 IF_FIMI_1392 FD 검토에서 B. Input Data 의 SE11·SE37 화면 목업 마감이 원조 빌더
(`build_sapscreen_ZMM_GET_FIRST_SALE_COST.py` 의 `grid()`·`screen_close()`)와 어긋난 것이 확인돼 규칙으로 옮겼다.

- **`skills/plan-to-spec/fd-funcspec.md`** — §7 신설. 필드·컴포넌트·파라미터 그리드는 데이터 행 뒤 빈 행 2줄(테두리·병합 동일,
  마지막 열 `FFF2CC`), 고정 항목 표는 빈 행 없음, 패널은 배경색(`F5E7DA`) 여백 밴드 한 줄로 끝내고 테두리 선(하단·좌우)을
  긋지 않는다. 선택화면 목업(`selblock`/`selend`)은 대상이 아니다.
- **`skills/plan-to-spec/SKILL.md`** — 완료 보고의 완전성 게이트에 "화면 목업 마감(빈 행 2줄·여백 밴드·하단 선 없음,
  fd-funcspec §7)" 항목 추가.

## [0.11.0] — 2026-10-21

### Added — sap-guide-docx: SAP 가이드 스타일 한국어 사용자 매뉴얼(md → docx) 스킬

ZCMR0100 커밋먼트 리포트 콕핏 사용자 매뉴얼(2026-10, 20쪽)을 사용자와 여러 차례 다듬으며 굳힌 작성 규칙과 생성
파이프라인을 스킬로 일반화했다. 원고는 markdown 이 원본이고 Word 는 빌드 결과물이다. 모양은 help.sap.com 가이드
PDF(표지·목차)와 SAP Best Practices 문서(본문 스타일)를 따른다.

- **`skills/sap-guide-docx/SKILL.md`** — 사실 수집 → 원고 작성 → 그림 → 빌드 → 쪽 배치 점검 → 글 점검 → 넘김의 7단계.
  쪽 배치에서 정상으로 둘 빈 공간(장 끝)과 고칠 빈 공간(장 중간, 밀린 그림·표 덩어리)을 가르는 기준과 고치는 순서.
- **`scripts/md2docx.js`** — 원고 → docx(docx·jszip). 표지(로고 왼쪽 위, 보안 등급·문서 버전·제목·부제), 목차 다음 쪽
  (장 굵게, 점선 리더는 styles.xml 패치), 장마다 새 쪽, 번호<탭>제목 머리글, SAP 표준 표·Note 상자, 두 줄 캡션,
  꼬리글(문서 제목·STYLEREF 현재 장·보안 등급·쪽 번호, 한국어 Word 는 "제목 1"). 소개 문단·그림·표 첫 행 묶기,
  목록 고아 방지, 표 뒤 짧은 문단 묶기, 작성 메모 주석은 배치에 영향 없음, 표 열 폭 자동 산정.
- **`scripts/build.py`** — 스크린샷 crop → docx → Word COM 필드·목차 갱신과 PDF(ASCII 임시 폴더, 끝나면 삭제) →
  쪽 끝 여백 측정 후 밀린 그림 8%씩 축소(하한 스크린샷 520·그림 500px, 효과 없으면 되돌림) → 결과 복사, 쪽 PNG,
  쪽별 보고(여백·장 시작·제목·그림, 원인 안내) → 찍을 스크린샷·확인 필요 목록 출력.
- **`scripts/flow_diagram.py`** — JSON 정의 → 세로 갈림길 흐름도 PNG(확인 단계 → 조치대상·확인 결과 상자 → 정상).
- **`scripts/lint_md.py`** — 작성 규칙 점검(경어체, 번호 없는·구어체 제목, 빼기로 한 장, 작업 경위 문구, 한 줄 세 문장,
  긴 목록, 그림 파일, 캡션 형식, 연결어미 뒤 쉼표 등 humanize-ko 일부, 확인 필요 건수).
- **`references/`** — `writing-rules.md`(무엇을 쓰고 뺄지·장 구성·문체·그림·표 규칙과 이유), `md-syntax.md`(원고 문법),
  `example-manual.md`(ZCMR0100 완성 원고), `flow_example.json`, `swimlane_example.py`(레인형 업무 흐름도).
- **`assets/sap_logo.png`** — 표지 로고(머리말 `logo: sap`).
- **`tests/validation/skills.test.ts`** — 스킬 목록에 `sap-guide-docx` 추가.

검증: ZCMR0100 원고를 스킬로 다시 빌드해 기존 docx 와 20쪽 전부 글자·그림 수 일치, 별도 에이전트가 스킬만 보고
가상의 ZMMR0310 외주 가공 입고 대사 매뉴얼(10쪽)을 완성하고 보고한 막힘 11건을 반영.

## [0.10.0] — 2026-09-15

### Added — humanize-ko: 한글 AI 티 제거 스킬 + 상시 게이트

[im-not-ai](https://github.com/epoko77-ai/im-not-ai) (epoko77-ai, MIT) 의 10대분류 70패턴 분류 체계를 mzc-sap 용으로
압축해 편입했다. 원본은 진단→윤문→finalize 에이전트 3콜 파이프라인이지만, 여기서는 **Claude 가 쓰고 결정적
스크립트가 판정**하는 단일 콜 구조다. 목표는 sap-writer·program-to-spec 등이 만드는 한글 문서가 사용자가 요청하지
않아도 "사람이 쓴 글"로 읽히게 하는 것이며, 내용·수치·SAP 용어는 건드리지 않는다.

- **`skills/humanize-ko/SKILL.md`** — 모드 A(새 문서 작성 시 자동 적용) / 모드 B(기존 글 윤문 요청). 규칙을
  *생성 시점 절대 규칙*(1회로 티 확정, S1)과 *완성 후 빈도 규칙*(반복될 때만 티, S2)으로 분리했다. 빈도 규칙을
  생성 시점 지시로 주면 모델이 그 표현을 아예 금지해 더 어색한 글이 나온다는 원저자의 운영 교훈을 그대로 반영.
- **`skills/humanize-ko/references/rules.md`** — 패턴 ID·임계·처방·치환 레시피·자체검증 체크리스트.
- **`scripts/humanize/ai-tell-check.mjs`** — 표준 모듈만 쓰는 탐지 엔진 + CLI. 약 45개 패턴을 정규식으로 세어
  등급(A~D)과 exit code(1 = 티 있음)로 판정. `--genre doc`(기본, 헤딩·불릿·표는 정상 구조로 보존) / `essay`.
- **`scripts/humanize/change-rate.mjs`** — 과윤문 게이트. 문자 바이그램 Dice 기반 변경률, 30% 경고 / 50% 중단.
- **`scripts/humanize-posttool.mjs`** (PostToolUse `Write|Edit|MultiEdit`) — 한글 `.md/.txt` 저장 직후 검사,
  티가 있으면 `decision: block` + 보고서로 지목 문장만 고치게 한다. `HUMANIZE_HOOK=0` 으로 끔.
- **`scripts/humanize-stop.mjs`** (Stop) — 한글 400자 이상 채팅 답변에서 S1 패턴 2종 이상일 때만 되돌린다.
  `stop_hook_active`·context_limit·사용자 중단은 통과. `HUMANIZE_STOP_HOOK=0` 으로 끔.
- **`scripts/session-start.mjs`** — 절대 규칙을 system-reminder 로 매 세션 주입.
- **`agents/sap-writer.md`** — 한글 산문 제약 1줄 추가.
- **`tests/validation/humanize.test.ts`** + `tests/fixtures/humanize/` — AI 글(D 등급) / 사람 글(A 등급) 픽스처,
  hook block/pass, run.cjs 경유 실행 검증.

## [0.9.0] — 2026-09-09

### Added — plan-to-spec: 기획 텍스트 → 구현 전 Functional Spec 스킬 신설

`program-to-spec`/`function-to-spec`이 "구현된 소스 → 문서"(As-Built, reverse)라면, 이 스킬은 그 **역방향(forward)** —
회의록·클로바노트·업무 측 초안 문서 같은 **구현 전 기획 텍스트**를 받아 "이 문서만 보고 개발자가 착수할 수 있는"
Functional Spec(Program Spec) Excel을 산출한다. 원조 산출물은 ZMM_GET_FIRST_SALE_COST FD(2026-08)이며,
그 작성 과정에서 검증된 규약을 스킬로 일반화했다.

- **`SKILL.md`** — 4대 계약: ① 기획 텍스트는 요구의 원천, **실데이터가 사실의 원천**(언급 오브젝트 전수 실측,
  오기는 "원안 X → 실물 Y"로 교정 기록) ② 조회문은 초안이되 **조건 하나하나는 업무 결정의 기록**(산문-조회문
  불일치는 실패) ③ 미확정은 전부 채번하고, 담당자 질문은 열린 질문이 아니라 **(a)/(b) 선택지 + 실데이터 근거**
  (구현 의도로 답 유도 금지) ④ 테스트 기대값은 상상값이 아니라 **실데이터를 단계별로 따라가 확인한 값**.
  `<Data_Verification_Rules>`에 실사고 사례 명문화: 다중행 조회 컬럼 오염 → 판정값 단건 재확인, 3중 조인 400 분해,
  KRW 0소수 통화 1/100 원시값, 집계 교차 검산.
- **`plan-guide.md`** — 요구사항 작성 가이드(가이드 모드). 기획 텍스트가 없거나 [필수] 항목(목적·배경/입력→출력)이
  결여되면 채워 쓸 양식(`기획요구사항_<주제>.md`)을 생성해 주고 멈춘다. 8절 구성([필수]2·[권장]3·[선택]3),
  "아는 만큼만 — 빈 칸은 미확정 채번, 오기는 실측 교정" 원칙, 예외·경계 절은 미확정 체크리스트 8항목의 사용자용
  번역. 채워진 양식도 검증을 대체하지 않는다(6·7절 답변도 실측 재검사).
- **`fd-funcspec.md`** — 7시트 산출 사양(표지/개요/Func Spec/테이블 목록/테스트 Data/별첨/유의사항) + 장 체계
  (1.A~5.9+A.업무 이슈). 산문+조회문 병행, 기간·기준일 명시 확정, "제외+W가 기본형·E는 요청 무효만",
  메시지 표 EN 원본·변수 추적성, 테스트 Data 실측 규격("전수 주장에는 기준 일자"), 금지 표현("~ 등"/"(생략)").
- **`fd-skeleton.py`** — 템플릿 xlsx 복사 + 시트 채움 방식 openpyxl 빌더 스켈레톤. 별첨·테스트 시트용 2.2 균일
  그리드 헬퍼, 조회문은 셀 하나(복사 편의), 저장 후 `verify()`가 `[FILL]`·금지 표현을 스캔해 PASS/FAIL.
- **`workflow-steps.md`** — Step 0(감지·충분성 판정·가이드 모드 분기) → 1(발화 단위 구조화 + 미확정 후보
  체크리스트 8항목 자체 검사) → 2(실데이터 검증 4종: 존재/경로 재현/기대값 실측/경계 전수) → 3(확정 라운드)
  → 4(빌더 생성) → **4.5 완전성 게이트 7항목**(통과 전 산출물 제시 금지) → 5(리뷰 루프 — 수정은 빌더 재생성으로만,
  사용자 수동 편집분은 빌더에 역반영).

### Notes

- 세 spec 스킬의 분기: 구현 전 기획 → `plan-to-spec`, 구현된 FM → `function-to-spec`, 구현된 리포트 등 →
  `program-to-spec`. `plan-to-spec`의 산출 FD는 `create-program`의 입력이 된다.
- 스킬 내 worked example 경로는 원조 개발 머신 기준 — 다른 환경에서는 참조 없이도 사양(`fd-funcspec.md`)만으로 동작한다.

## [0.8.0] — 2026-07-20

### Added — function-to-spec: 함수 모듈 전용 As-Built TD 스킬 신설

`program-to-spec`은 리포트/클래스/CDS를 전제로 설계되어 **함수 모듈에는 구조가 맞지 않았다.** 함수는 화면·이벤트가
아니라 **인터페이스 계약(파라미터)·트랜잭션 경계(커밋)·예외 반환 규약·호출자**가 본질이다. 이를 위해 장 체계를
재정의한 전용 스킬을 신설했다. 서식·색상·빌더 규약·완전성 게이트는 `program-to-spec`과 동일하게 계승한다.

- **`SKILL.md`** — 함수 전용 4대 계약. 기존 3대 계약(무축약·소스 우선·재구현 가능)에 **계약 3 "함수 경계를 넘는
  것은 반드시 명시한다"** 를 추가: 호출자가 알아야 하는 것(넘길 값·받을 값·예외 시점·내부 커밋 여부)은 누락 불가.
  `<Scope_Rule>`(대상 FM + 그룹 인클루드 전량, 형제 FM은 목록만·공유 FORM은 명시),
  `<Interface_Chapter_Trigger>`(RFC 속성·외부 시스템 파라미터·URL 조립·연계 로그·외부 호출 수단 5신호 자동 판정).
- **`fm-asbuilt.md`** — 장 체계 A-0~T(21장) 사양. `program-to-spec`의 A~R을 함수 구조로 재정의: 화면 목업 자리에
  **C 인터페이스 계약**, 필드카탈로그 자리에 **N 트랜잭션·커밋 정책**, 이벤트·GUI 자리에 **O 예외 매트릭스**,
  신규 **S 호출자(Where-Used)** · **T 인터페이스 정의**. 5대 원칙에 **"선언되었으나 도달 불가능한 것도 쓴다"**
  신설 — 상위 검증에 막힌 dead branch는 숨기지 말고 사유와 함께 명시하고 오픈 이슈로 채번.
- **`fm-skeleton.py`** — 6시트 openpyxl 빌더. `verify()`에 **필수 5장(C·K·N·O·S) 실질 내용 검사** 추가 —
  본문이 40자 미만이거나 "해당 없음"이면 FAIL. 파라미터 전수 검증(`PARAMS_CHECK`) 추가.
  `HAS_INTERFACE` 플래그로 T장 포함/생략을 제어하되 **장 번호·순서는 항상 유지**.
- **`workflow-steps.md`** — Step 1.9에 함수 전용 수집 지시 명문화: **"파라미터는 Local Interface 선언 블록에서
  읽어라. 호출부가 넘기는 것만 보고 답하면 오답"**(호출부가 생략한 OPTIONAL 파라미터 누락 방지),
  조기 `RETURN`·`RAISE`·`TRY/CATCH` 지점별 채번, **예외를 삼키는 지점 별도 보고**, 도달 불가 분기 필수 보고.
  Step 4.5 완전성 게이트에 파라미터·예외·조기RETURN·호출자 카운트와 T장 대조 항목 추가.

### Notes

- `program-to-spec`은 변경 없음. 두 스킬은 서식·게이트 규약을 공유하되 장 체계만 다르다.
- 대상이 리포트/모듈풀/클래스/CDS/RAP이면 `program-to-spec`, 함수 모듈이면 `function-to-spec`으로 분기한다.

## [0.7.1] — 2026-07-14

### Fixed — program-to-spec: 무축약이 기본값이 되도록 계약·게이트 신설 (사용자 반복 지시 제거)

사용자가 매 실행마다 "축약 없이 누락 없이", "FD보다 소스가 최신", "FD와 소스를 첨부했습니다"를 손으로 붙여야 했던
문제의 원인 3가지를 구조적으로 제거. 0.6.30에서 §0-4 전수 원칙을 넣었지만 **`td-asbuilt.md`(렌더링 단계)에만**
있었던 탓에, 그 앞 분석 단계(`sap-analyst`)에서 이미 압축된 결과가 넘어오면 복구가 불가능했다.

- **`SKILL.md` § Non_Negotiable_Contract 신설** — 스킬 진입 즉시 발효되는 3대 계약: (1) 무축약·전수 — "주요 N개 /
  ~등 / 이하 유사 / (생략)" 금지, **로직이 길면 축약이 아니라 분할 서술**; (2) 소스가 진실, FD·기존 TD는 보조 —
  충돌 시 소스를 싣고 차이는 S-2로 채번, FD에만 있는 기능은 "미구현" 명시; (3) 합격 기준 = "이 문서만 보고
  업무·재구현 가능한가". 경량 스펙(L1~L4)을 명시 요청한 경우에만 완화.
- **`workflow-steps.md` Step 3 — 분석 단계 축약 차단 (핵심).** analyst 지시에서 "main logic **narrative**"라는
  요약 유도 표현을 제거하고, 디스패치 프롬프트에 그대로 넣을 **전수 추출 계약**을 명문화: 유한 목록 전수 반환,
  금지 표현 열거, FORM/METHOD별 호출위치·입출력·내부 처리 단계까지("~을 처리한다" 한 줄 요약은 불합격),
  자체 카운트 동반 제출, 길면 줄이지 말고 **분할 반환**.
- **`workflow-steps.md` Step 4.5 완전성 게이트 신설** — 선언만으로는 안 지켜지므로 **기계적 카운트 대조**로 강제.
  원천(소스) 대비 문서의 FORM·필드·심볼·메시지·FM·테이블·SELECT·화면·OK코드 수를 비교해 `문서 < 원천`이면
  **불합격 → 누락 보완 → 재검사**. 금지 표현 스캔 포함. 게이트 통과 전에는 사용자에게 산출물을 제시하지 않으며,
  결과를 1줄로 보고(`FORM 24/24 · 필드 118/118 …`). Step 5는 게이트 통과 후에만 진입.
- **`SKILL.md` § Local_Input_Discovery 신설** — 메시지·ARGUMENTS의 파일/폴더 경로를 자동 인지: xlsx→원본 문서,
  디렉토리→구현 소스 스냅샷(**하위 전량 열거 후 전부 읽기**), 이미지→실측 결과. MCP 접속 가능 시 MCP가 정본,
  로컬은 대조용(불일치는 S-2 기록). **이미 감지된 항목은 Step 0에서 되묻지 않는다.**

### Fixed — td-skeleton.py 클라이언트 정보 제거 (재발)

병렬 세션에서 다시 유입된 고객사 정보를 제거: 표지 머리글에 하드코딩돼 있던 프로젝트명을 `PROG["project"]`
입력값으로 치환(비우면 머리글에서 생략), 헤더 주석의 고객 프로그램명·버전 표기를 일반화. 스킬 폴더 전체 재스캔 0건.

## [0.7.0] — 2026-07-14

### Added — ATC quality checks, interactive debugger, and object version history (vendor pin → `7d818dc`)

New MCP tool families ported into the vendor engine (`abap-mcp-adt`), verified live against SA8. Minor
version bump for the new capability surface. Vendor pin `185c0b3` → `7d818dc`.

**ATC — ABAP Test Cockpit (SAP-official static quality checks):**
- `RunAtcCheck` — one-call orchestration (check-variant worklist → run → findings), returns findings
  sorted by priority (1=error / 2=warning / 3=info) with check title, message, and source location.
  Live-verified: detected priority-1 "Large table VBAK: No WHERE condition" on a Z program.
- `GetAtcCustomizing` — system check variant + exemption reasons.
- Wired into `analyze-code`: the `sap-code-reviewer` runs ATC (Step 2b) and cites priority-1/2 findings as
  **first-class SAP-official evidence** alongside its own root-cause + fix, instead of opinion-only review.

**Interactive debugger (11 tools, on-prem):**
- `DebuggerSetBreakpoints` / `DebuggerDeleteBreakpoints`, `DebuggerListen` (long-poll with a bounded,
  MCP-friendly timeout) / `DebuggerListeners` (409 conflict surfaced as info) / `DebuggerDeleteListener`,
  `DebuggerAttach` / `DebuggerStack` / `DebuggerVariables` / `DebuggerChildVariables` / `DebuggerStep` /
  `DebuggerSetVariableValue`.
- Wired into `sap-debugger`. Workflow: set breakpoints → listen → user runs the program → attach → inspect
  stack/variables → step. Live-verified at the API level (breakpoint set + server-assigned id + delete).
- Purpose in the roadmap: dynamic verification of generated code once the create-write path is unlocked.

**Revisions — object version history:**
- `GetRevisions` — version/author/date/URI per revision, resolved via the versions relation link on object
  metadata (works across object types). Wired into `sap-analyst` + `program-to-spec` (개정 이력 evidence).

REST contracts referenced from marcellourbani/abap-adt-api (MIT) and re-implemented in the engine's
direct-REST style (no code copied). Read-only tools (ATC/revisions) available on onprem+cloud; the debugger
is onprem-only. These are analysis/debug tools — the server-write policy lock is unchanged in this release.

## [0.6.30] — 2026-07-14

### Improved — program-to-spec As-Built TD: exhaustive-enumeration principle + prior-builder skeleton compliance

Two review-rejection lessons from production TD work, folded into `td-asbuilt.md`:

- **§0 principle 4 — 전수(全數) 원칙 (no omission/abbreviation).** Finite populations (FORM routines,
  structure fields, text symbols, messages, FM parameters, OK codes, events, tables) must be listed
  exhaustively — never replaced by "top N" / "~ etc." / category summaries (summaries sit *on top of* the
  full list, not instead of it). Sole intentional exception: standard INCLUDE/dictionary inheritance, which
  must still be flagged in-table as "(INCLUDE) STRUCTURE XXX — all fields inherited". A reviewer asking
  "anything missing?" already means failure.
- **§4 prior-builder reuse does not waive skeleton conventions.** Reusing a builder from an earlier session
  still requires the `td-skeleton.py` conventions — cover top/bottom navy bars, chapter titles (12pt + light-
  blue band), body-sheet freeze (A2), PermissionError version fallback — and a passing `verify()`. (Real
  case: a reused prior builder shipped without cover bars/title bands and was rejected as "pre-improvement
  template".)
- Verify checklist +2 items covering both rules.

Skill-only change (vendor pin unchanged, `185c0b3`). Templates kept generic (client-ref scan clean).

## [0.6.29] — 2026-07-13

### Fixed — vendor pin drift auto-correction at MCP startup (no more manual `git reset` after every update)

Root cause of the recurring "stale vendor" gotcha: `vendor/` is gitignored but `claude plugin update`
copies the source tree verbatim into the new cache version, so a stale source `vendor/` (or an old cache
vendor) lands at the *wrong* pinned SHA — the engine then silently runs old code (e.g. missing the 0.6.26
OData CSRF header fallback), and the only fix was a manual `git fetch + reset --hard <pin>` in the cache
after every reinstall. The bridge now self-heals:

- **`bridge/mcp-server.cjs`** — on MCP startup, after confirming the launcher exists, verify the vendor pin
  via `build-mcp-server.mjs --check`; on drift (exit 2) auto-correct with the new fast `--checkout`
  (git fetch + checkout of the pinned SHA only — no npm, ~2 s) so the running engine always matches the pin.
  The missing-launcher auto-build is also un-gated (was behind `MZC_SAP_MCP_AUTOBUILD=1`), and all build
  output is routed to stderr (`stdio: ['ignore', 2, 2]`) so it can never pollute the MCP stdout/JSON-RPC
  channel.
- **`scripts/build-mcp-server.mjs`** — new `--checkout` mode: fast pin correction that fetches + checks out
  the pinned SHA without `npm ci`. The committed vendor `dist/` is the already-built engine and
  `node_modules` is stable across pin-only bumps, so a checkout alone repairs a stale-copied cache — and it
  sidesteps `npm ci`, which is fragile on Windows (file-lock/EPERM). A genuinely missing dep still falls back
  to the bridge's existing `node_modules` self-heal.
- Removed the stale committed source `vendor/` copy (regenerated fresh at the pin on demand).

Verified end-to-end: drifted cache vendor → bridge detects drift → auto-`--checkout` corrects to the pin in
~2 s (stderr-only) → launcher loads → live SA8 call returns 200. Vendor pin unchanged (`185c0b3`).

## [0.6.28] — 2026-07-10

### Improved — program-to-spec As-Built TD: format inheritance, business context, Flow diagram, FD-late reconciliation

Six techniques validated in production TD work, folded into `td-asbuilt.md` (+ `SKILL.md` summary/checklist):
- **§1.5 precise format inheritance** — when a template exists, extract its style (font / fill / border /
  column-width / tab-color, incl. "auto vs explicit black") into builder constants and diff the format
  signature (target: all-MATCH).
- **§3 A-0 business background & usage flow** — mandatory "who / when / why" cycle section, FD-cited (grey
  note when reverse-inferred).
- **§3 B Flow as a diagram** — text trees (│├└) banned; cell-based colored boxes (4-color legend + ▼ arrows
  + 2-tier button branches + indented sub-paths).
- **§4 verify expanded** — completeness spot-check (exhaustive FORM/symbol keyword scan, zero "미제공/
  not-provided" residue) + format compare (no eyeballing).
- **§5–7 FD-late reconciliation** — reverse-inference → promote to evidence; FD↔impl diffs → S-2 numbering
  (pending-confirmation); "not-provided" wording corrected throughout; structural changes vs FD original →
  S-1; one-line revision history.
- **§2 test sheet** — honest 3-state status (done + evidence / re-run-needed + reason / not-run).

Skill-only change (vendor pin unchanged, `185c0b3`). Templates kept generic (no client/project refs).

## [0.6.27] — 2026-07-10

### Improved — program-to-spec As-Built TD skill (S1–S3), kept generic

- **S1 opener questions** (`SKILL.md`): Q2 now also asks for a prior TD / develop docs (not just
  FD) as the source of confirmed-history, measured values, and FM internals; Q4 warns that source
  comments are a pre-confirmation snapshot.
- **S2 FM measurement** (`agents/sap-analyst.md`, `workflow-steps.md`): sap-analyst gains 4
  read-only FM tools (GetFunctionModule / ReadFunctionModule / GetFunctionGroup / GetTransaction);
  Step 1.9 requires full FM signatures + internal-processing detail, with an orchestrator fallback
  when the agent cannot read them.
- **S3 sheet structure** (`td-asbuilt.md`, `td-skeleton.py`): deliverable goes 6 → 8 sheets (cover
  summary box / 2-1 functional · 2-2 screen · 2-3 technical split / a dedicated confirmed-&-open-
  issues ledger sheet); skeleton rewritten for 8 sheets with source-doc branching and a `verify()`
  that checks per-sheet chapter placement. Smoke test: 8 sheets, verify PASS.
- Kept generic: project-specific program / version references introduced during the improvement were
  re-generalized — 0 client/project refs remain (continues the 0.6.25 policy).

## [0.6.26] — 2026-07-10

### Fixed — OData RFC backend: header-based CSRF fallback (`X-Requested-With`)

Vendor pin bumped `4c5f3fb` → `185c0b3`. Gateways configured for header-based CSRF
protection (real-world case: IDES S/4HANA 2023) never issue an `X-CSRF-Token` on the
`GET $metadata` probe and reject FunctionImport POSTs with 403 "X-CSRF validation failed
as X-REQUESTED-WITH request header is missing" — the vendored `lib/odataRfc` previously
hard-failed there ("server did not return an X-CSRF-Token header"), making the OData RFC
backend unusable on such systems. Now `fetchCsrf()` returns a token-less session (probe
cookies kept) and every POST carries `X-Requested-With: XMLHttpRequest` (harmless alongside
a token; token path stays primary). 403s clear the CSRF cache and retry exactly once,
bounded — also fixing a previously unbounded 403 retry recursion. Verified live: `Textpool`
READ and `Dispatch` (DYNPRO_READ / CUA_FETCH) return HTTP 200 with Basic auth + header, no
token. Unit tests 26/26 pass (5 new fallback tests). Vendor commit `185c0b3` is on upstream
branch `fix/odata-csrf-header-fallback` (pin fetches by SHA; merge to `main` pending).

## [0.6.25] — 2026-07-09

### Removed — client/project-specific references from program-to-spec templates

Stripped all client-name and real project program mentions from
the program-to-spec skill so the templates ship generic/reusable: `SKILL.md` description,
`td-asbuilt.md` verified-case line + one finding example, and `td-skeleton.py`'s two dangling
`build_td_reference_<program>.py` references (a non-shipped project file) — generalized to point
at `td-asbuilt.md` §3~§4 + the in-file example block. Verified: 0 client/project refs remain,
`td-skeleton.py` syntax OK. Skill-only change (vendor pin unchanged).

## [0.6.22] — 2026-07-08

### Changed — program-to-spec L5 (As-Built TD) now a variable-length openpyxl builder

The deepest depth level (L5 As-Built Technical Design) previously cloned a fixed-slot Excel
template (7 sheets, 5 parameter rows, 12 fixed logic steps), so it could not fit programs of
different shapes. L5 now generates via a variable-length openpyxl builder
(`skills/program-to-spec/td-skeleton.py`, driven by `skills/program-to-spec/td-asbuilt.md`),
sizing sheets and sections to the actual program. L1–L4 are unchanged (still the right fit for
lighter specs), so existing UX is preserved. Source collection keeps using the skill's MCP
auto-read — the previous manual HTML-upload step is gone.

Usage: `/mzc-sap:program-to-spec <PROG>` → choose **L5 As-Built TD** at the Depth prompt (or
"<PROG> TD 만들어줘" jumps straight to L5).

## [0.6.21] — 2026-07-08

### Fixed — sap-doctor alignment with multi-profile / connection-only / local-marketplace reality

- `scripts/prune-cache.mjs`: active-version resolution now falls back to the plugin's own
  manifest when `~/.claude/plugins/marketplaces/mzc-sap` does not exist (local-path
  marketplace dev installs previously always exited 2). Added a delete-phase safety rail:
  `--yes` is refused when the resolved active version has no cache entry (protects against
  a version-bumped source tree wiping the running cache). Human output shows the
  resolution source (`marketplace` / `self-manifest`).
- `skills/sap-doctor/diagnostic-checks.md` Layer 1: config check now follows the
  multi-profile layout (`~/.mzc-sap/profiles/<alias>/config.json`, alias resolved from the
  project's `.mzc-sap/active-profile.txt`); legacy project-local `.mzc-sap/config.json` kept
  as fallback. Removes the false WARN on migrated installs.
- Layer 4 renamed **Required ABAP Objects → Server-Side ABAP Objects (optional install)**:
  a system with no 9a/9b objects at all now reports **INFO "connection-only mode"** instead
  of FAIL/WARN; partial or inactive installs remain WARN. `SKILL.md` output examples and
  remediation routing updated to match.
- Layer 2 bridge preflight doc: documented cwd sensitivity — `--check` must run from the
  project root or it produces a false "Config not found" failure.

## [0.6.19] — 2026-07-01

### Added — `/mzc-sap:add-system` skill (form-based profile provisioning)

New skill that launches a small localhost web form (Horizon-styled plain HTML) for adding a SAP system without the interactive setup wizard's Q&A. On submit, the form backend (`scripts/add-system-form.mjs`) calls the existing `sap-profile-cli.mjs add` engine to create the profile `sap.env` + `config.json` + OS-keychain password, then creates the per-system work dir (`<systemsRoot>/<sid>`, default `<home>/sap`) + `.mzc-sap/active-profile.txt` pointer and runs `validate`. The password is entered on a loopback-only (`127.0.0.1`) form gated by a per-launch nonce and stored in the OS keychain — never written to `sap.env` in plaintext. Scope is profile creation only; the live connection test + Z-helper (9a/9b) install still require a Code session bound to the target system.

Version realignment: `plugin.json` / `marketplace.json` were at 0.6.18 while `package.json` / CHANGELOG had lagged at 0.6.16 (0.6.17/0.6.18 carried no CHANGELOG entry). 0.6.19 brings all four back in sync.

## [0.6.16] — 2026-06-30

### Fixed — Windows symlink crash on plugin install (vendored `file:` deps)

Vendor pin bumped to `20a56a6`, which adds `install-links=true` to the vendor `.npmrc`. The vendor consumes its 8 bundled engine packages as `file:vendored/...` dependencies; npm symlinks `file:` deps by default, and Node's `require()` cannot resolve those symlinks on stock Windows (no Developer Mode), so the MCP launcher crashed at startup with a `Cannot find module` error for one of those packages. With `install-links=true`, every npm install/ci in the vendor dir — including Claude Code's own plugin installer — materializes the vendored deps as COPIES instead of symlinks, so `claude plugin update` builds cleanly on Windows without Developer Mode/admin or a manual `npm ci --install-links`.

## [0.6.15] — 2026-06-30

### Added — transportable-write permission gate (PreToolUse hook)

`transport-validator.mjs` rebuilt from a dead advisory stub into a package-aware permission gate over both SAP MCP servers. `CreateTransport` is denied (change requests are created manually in SE09/SE10 and the TR number is handed to the write tools); writes to a transportable package always prompt; writes to a local `$TMP` / `$*` / `LOCAL` package defer to the normal permission flow (ask once, automatic only if the user chose "always allow"). This closes the per-tool-name allow-list leak where allowing a $TMP `CreateProgram` for convenience would also auto-approve transportable `CreateProgram`.

### Fixed — multi-profile resolution uses `.mzc-sap` (ReloadProfile hot-switch)

Vendor pin bumped to `412e613`. Profile resolution (startup `activateProfile` + `ReloadProfile`) now reads `.mzc-sap` / `MZC_SAP_HOME_DIR` first — matching the bridge. Previously the vendor read a legacy layout, so editing the `.mzc-sap` active-profile pointer and calling `ReloadProfile` silently kept the old system; live system switching across profiles now works.

### Fixed — GetBadiImplementations / GetTransaction on S/4HANA

Vendor pin `412e613` carries the S/4HANA ADT Data Preview paths for `GetBadiImplementations` (classic BAdI via `SXS_ATTR`/`SXC_*`) and `GetTransaction` (`TSTC`/`TSTCT`/`TSTCA`), plus a length guard that returns `kind=unknown` for over-length (>20-char) BAdI definition names instead of leaking a raw ADT HTTP 400.

### Changed — agents/skills inherit the session model

All agent and skill dispatches follow the session model (Opus 4.8) instead of the pinned Opus 4.7 / Sonnet 4.6 / Haiku 4.5 tiers; tiered banners/prefixes normalized.
