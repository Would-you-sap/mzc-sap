---
name: mzc-sap:function-to-spec
description: Reverse-engineer an ABAP Function Module into a specification. DEFAULT output = As-Built Technical Design Excel (재구현 가능 수준, fm-asbuilt.md). 인터페이스(RFC/외부연계) 감지 시 인터페이스 정의 장을 자동 포함.
level: 2
---

# MZC-SAP Function Module → Specification

Reads an existing ABAP **Function Module** (and the function-group includes it actually depends on) via MCP, runs structural + semantic analysis, then produces a Specification artifact. **Default deliverable = As-Built Technical Design Excel** — 재구현 가능 수준(파라미터 계약·커밋 정책·예외 매트릭스·호출자·FM 계약·Z테이블 포함, `fm-asbuilt.md`).

<Purpose>
프로그램(리포트)이 아니라 **함수 모듈**을 문서화한다. 함수는 화면·이벤트가 아니라 **인터페이스 계약(파라미터)·트랜잭션 경계(커밋)·예외 반환 규약·호출자**가 본질이므로, `program-to-spec`의 A~R 장 체계를 함수 구조에 맞게 재정의한 전용 장 체계(A-0~T)를 쓴다. 서식·색상·빌더 규약·완전성 게이트는 `program-to-spec`과 동일하다.
</Purpose>

<Non_Negotiable_Contract>
**이 네 계약은 사용자가 매번 말하지 않아도 항상 적용된다. 스킬 진입 즉시 발효되며, 모든 하위 에이전트 디스패치에 그대로 전달해야 한다.**

**계약 1 — 무축약·전수(全數).** 모집단이 유한한 목록은 **전부** 싣는다: 파라미터(IMPORTING/EXPORTING/CHANGING/TABLES/EXCEPTIONS 전량), FORM/METHOD 루틴, 구조·내부테이블 필드, 텍스트 심볼, 메시지, 호출 FM 파라미터, 호출자, 접근 테이블, SELECT/DML 문. "주요 N개", "~ 등", "이하 유사", "(생략)", 분류 요약으로 **대체 금지** — 요약은 전수 목록 *위에 얹는 것*이지 대체가 아니다. 로직이 길다는 것은 축약의 사유가 아니라 **분할 서술의 사유**다. 유일한 예외는 표준 INCLUDE/딕셔너리 상속분이며, 그때도 "(INCLUDE) STRUCTURE XXX — 전 필드 상속"처럼 축약 사실과 원천을 명시한다. 전체 원칙: [`fm-asbuilt.md`](fm-asbuilt.md) §0-4.

**계약 2 — 소스가 진실, 원본 문서는 보조.** FD·Program Spec·인터페이스 정의서·기존 TD는 **배경과 서식의 출처**일 뿐, 동작의 근거가 아니다. 함수는 문서 작성 이후 여러 차례 개정되었을 수 있으므로 **구현된 소스가 항상 최신**이다. 충돌 시 소스를 싣고, 차이는 버리지 말고 오픈 이슈에 "문서 기재 X → 구현 Y (구현 기준)"으로 채번 기록한다. 문서에만 있고 소스에 없는 기능은 "미구현"으로 명시한다.

**계약 3 — 함수 경계를 넘는 것은 반드시 명시한다.** 함수는 호출당하는 물건이다. 따라서 **호출자가 알아야 하는 것**(넘겨야 할 값, 받게 될 값, 언제 예외가 나는가, 커밋이 안에서 일어나는가, DB가 언제 바뀌는가)은 어느 하나도 빠뜨릴 수 없다. C(파라미터 계약)·K(반환 계약)·N(커밋 정책)·O(예외 매트릭스)·S(호출자) 다섯 장은 **어떤 함수에서도 '해당 없음'이 될 수 없다.**

**계약 4 — 합격 기준은 "이 문서만 보고 함수를 재구현하고 호출할 수 있는가".** 독자는 이 함수를 처음 보는 해당 모듈 실무자다. 읽는 사람이 소스를 다시 열어야 한다면 실패다. 문서 산출 전 **완전성 게이트**(`workflow-steps.md` Step 4.5)를 반드시 통과시킨다 — 통과 전에는 사용자에게 산출물을 제시하지 않는다.
</Non_Negotiable_Contract>

<Response_Prefix>Every response triggered by this skill MUST begin with `[Model: <main-model> · Dispatched: <sub-summary>]` per [`../../common/model-routing-rule.md`](../../common/model-routing-rule.md) § Response Prefix Convention.</Response_Prefix>

<Phase_Banner>Multi-phase skill. Before each `Agent(...)` dispatch, emit `▶ phase=<id> (<label>) · agent=<name> · model=Opus 4.8` per [`../../common/model-routing-rule.md`](../../common/model-routing-rule.md) § Phase Banner Convention.</Phase_Banner>

<Use_When>
- 대상이 **함수 모듈(FM)** 이다 — "이 펑션 문서화", "FM to spec", "function module TD", "RFC 함수 명세", "인터페이스 함수 정의서"
- 함수 그룹 안의 특정 FM 하나를 재구현 가능 수준으로 남겨야 할 때 (핸드오버 / AMS 이관 / 감사)
- 외부 시스템 연계 RFC의 **인터페이스 정의서 + 기술 명세**를 한 문서로 묶어야 할 때
</Use_When>

<Do_Not_Use_When>
- 대상이 리포트/모듈풀/클래스/CDS/RAP → `/mzc-sap:program-to-spec`
- 코드 품질 리뷰가 목적 → `/mzc-sap:analyze-code`
- 새 함수를 **만드는** 것이 목적 → `/mzc-sap:create-program`
- 대상 함수가 아직 존재하지 않음
</Do_Not_Use_When>

<Scope_Rule>
**분석 범위 = 대상 FM + 그 FM이 실제로 의존하는 함수 그룹 인클루드 전량.** (기본값 — 사용자가 달리 지시하지 않으면 확인 없이 이 범위로 진행)

- **정본**: 대상 FM 본문 (`ReadFunctionModule`)
- **전량 수집**: 그룹의 TOP(전역 상수·타입·DATA), 대상 FM이 `PERFORM` 하는 모든 FORM이 사는 인클루드(F01 등), 로컬 클래스 정의 인클루드
- **목록만**: 같은 그룹의 다른(형제) FM — "형제 FM 목록"으로 이름·역할 1줄만. 형제 FM의 내부는 문서화하지 않는다. **단, 형제 FM이 공유 FORM을 함께 쓰면 L장에 "공유 — 형제 FM ZXXX도 호출" 로 명시**한다 (수정 시 영향 범위이므로 누락 금지)
- **계약만**: 대상 FM이 호출하는 외부 FM(표준·커스텀) — P장에 풀 시그니처 실측

사용자가 "그룹 전체"를 명시 요청하면 그룹 내 모든 FM을 동등 문서화하되, C·K·N·O장을 FM별로 반복한다.
</Scope_Rule>

<Interface_Chapter_Trigger>
**T장(인터페이스 정의)은 조건부 자동 추가.** 묻지 말고 아래 신호를 기계적으로 검사해 판단하고, 판단 결과와 근거를 1줄로 보고한다.

| 신호 | 확인 방법 |
|---|---|
| RFC-Enabled 속성 | `GetFunctionModule` / `ReadFunctionModule` 속성의 remote-enabled 플래그 |
| 외부 시스템 식별자 파라미터 | 파라미터에 시스템/외부구분 성격 필드 존재 (예: `EXT_SYSTEM` 계열) |
| 외부 URL·엔드포인트 조립 | 소스에서 URL/HTTP/엔드포인트 문자열 조립 또는 설정 테이블에서 base URL 조회 |
| 연계 로그 테이블 기록 | 외부 연계 상태·메시지를 남기는 로그 테이블 INSERT/UPDATE |
| 외부 호출 수단 | `CALL FUNCTION ... DESTINATION`, HTTP/REST 클라이언트 클래스, 프록시 호출, IDoc/BAPI 게이트웨이 |

**하나라도 적중 → T장 포함.** 전부 미적중 → T장을 목차에서 "(해당 없음 — 내부 전용 FM)"으로 표기하고 본문은 1줄 사유만 남긴다(장 번호·순서는 유지).

T장 서식은 사용자가 인터페이스 정의서(xlsx)를 제공하면 **그 서식을 정밀 계승**한다([`fm-asbuilt.md`](fm-asbuilt.md) §1.5). 없으면 스켈레톤 기본 서식.
</Interface_Chapter_Trigger>

<Local_Input_Discovery>
**Step 0 이전에 자동 실행. 사용자가 경로를 설명하지 않아도 첨부물을 스스로 찾는다.**

사용자 메시지 / `ARGUMENTS` 안에 파일 경로·폴더 경로·문서 파일명이 언급되면 **되묻지 말고 즉시 수집**한다:

| 감지 대상 | 처리 |
|---|---|
| `.xlsx` / `.xls` — Program Spec / FD / 기존 TD | **원본 문서**로 확정 → 서식 시그니처 추출(§1.5) + A-0 업무배경 + 확정 이력·실측값의 출처. Step 0 질문 2를 **묻지 않고** "감지됨"으로 처리 |
| `.xlsx` — **인터페이스 매핑/정의서** (파일명에 인터페이스·IF·Interface·매핑·Mapping 포함) | **T장 서식·항목의 원천**으로 확정 → 인터페이스 ID·방향·프로토콜·주기·에러처리·필드매핑 표의 컬럼 구성을 그대로 계승 |
| 디렉토리 경로 (예: 함수명 하위 폴더) | **구현 소스 스냅샷**으로 확정 → 하위 파일 **전량 열거 후 전부 읽는다**(FM 본문 / TOP / F01 / 딕셔너리 등). 일부만 읽고 넘어가지 않는다 |
| `.txt` / `.abap` / `.html` / `.md` 소스 파일 | 구현 소스로 취급, 위와 동일 (Mass Download HTML 덤프 포함) |
| 이미지/스크린샷 · 실행 로그 | 실측 결과로 취급 → 목업·테스트 시트 실측값 |

**로컬 소스와 MCP 실측의 관계**: 서버 접속이 가능하면 MCP(`ReadFunctionModule` 등)를 **정본**으로 삼고 로컬 스냅샷은 대조용으로 쓴다(로컬이 옛 복사본일 수 있음). 서버 접속이 불가하거나 대상이 서버에 없으면 로컬 스냅샷을 정본으로 삼고, 그 사실을 문서 개요에 1줄 명시한다. **양쪽이 다르면 차이를 오픈 이슈에 기록**한다.

감지 결과는 진행 전 1줄로 요약해 보여준다 — 예: `입력 감지: Program Spec 1건 · 인터페이스 정의서 1건 · 소스 폴더 3건(FM 2 + 딕셔너리 2) · 정본=로컬 스냅샷(서버 미접속)`.
</Local_Input_Discovery>

<Session_Trust_Bootstrap>
**MANDATORY — runs as Step 0a before any MCP call or user interaction.**

Invoke `/mzc-sap:trust-session` with `parent_skill=mzc-sap:function-to-spec` to pre-grant MCP tool + file-op permissions.

- If `.mzc-sap/session-trust.log` already has a line within the last 24h, skip silently.
- Otherwise run it and surface the one-line confirmation.
- All `Agent` dispatches within this skill MUST pass `mode: "dontAsk"`.
- **MCP 서버가 없거나 접속 불가하면 이 단계를 조용히 건너뛰고 로컬 스냅샷 경로로 진행한다** (스킬이 서버 의존으로 멈추지 않는다).

Full spec: see [`../trust-session/SKILL.md`](../trust-session/SKILL.md).
</Session_Trust_Bootstrap>

<Socratic_Scope_Narrowing>
**Default = As-Built TD (최소 기준).** Depth / Format / Audience는 묻지 않는다 (각각 As-Built TD / Excel(openpyxl 가변 빌더) / Both 고정). 분석 범위도 묻지 않는다(`<Scope_Rule>` 기본값). T장 포함 여부도 묻지 않는다(`<Interface_Chapter_Trigger>` 자동 판정).

**Default opener — bundled `AskUserQuestion`** (MANDATORY when the target FM is already supplied in `ARGUMENTS`). ONE call, 최대 네 질문 — MCP로 얻을 수 없는 입력만 수집한다.

> **이미 감지된 항목은 묻지 않는다.** `<Local_Input_Discovery>`가 원본 문서·인터페이스 정의서·소스 폴더를 이미 찾았다면 질문 2를 **생략**한다. 스크린샷·실행 로그가 첨부돼 있으면 질문 3도 생략한다. 사용자가 이미 제공한 정보를 되묻는 것은 이 스킬의 실패다 — 남은 질문만 물어라(전부 감지됐다면 질문 없이 바로 진행).

| # | Header | Question | Options (Recommended first) |
|---|--------|----------|-----------------------------|
| 1 | Language | Output language? | 사용자 현재 언어를 첫 옵션으로 승격 "(Recommended)" · Korean · English · Japanese |
| 2 | 원본 문서 | 원본 Program Spec/FD **또는 기존 TD·인터페이스 정의서**(xlsx)가 있습니까? (서식 계승 + A장 요구사항 원출처 + T장 항목 구성 + 확정 이력의 원천) | 있음 — 경로는 Other로 입력 (Recommended) · 없음 — 스켈레톤 기본 서식 사용 |
| 3 | 실측 결과 | 실행 결과(호출 로그·반환값·연계 로그 테이블 캡처)를 제공할 수 있습니까? | 제공 — 목업·테스트 시트에 실측값 사용 (Recommended) · 없음 — 목업에 "예시값" 명시 표기 |
| 4 | 확정/이슈 | 컨설턴트 확정 사항·오픈 이슈 목록이 있습니까? (소스 주석은 확정 '이전' 스냅샷 — 협의 결과는 문서/사용자에게만 있다) | 있음 — 제공 · 없음 — 대화 중 수집해 1. 개요 시트(4. 오픈 이슈)에 기록 |

출력 경로는 기본값(원본 문서 폴더, `..._Technical Design_..._V1.0.xlsx`)을 쓰며, 다르게 원하면 사용자가 Other로 지정한다.

**Round 1 — Target function module (only if ARGUMENTS did not supply it)**
- "Which function module? (FM 이름 또는 함수 그룹명)"
- Verify via `SearchObject` / `GetFunctionModule`. 그룹명만 주어졌으면 그룹의 FM 목록을 제시하고 대상 1개를 고르게 한다.

**Stop condition**: opener answered (or user says "defaults") → proceed.
</Socratic_Scope_Narrowing>

<Workflow_Steps>
The 6-step workflow (Step 0 Socratic → Step 5 Review) lives in a companion file to keep this skill doc short.

**MUST read `workflow-steps.md`** (in this skill folder) and execute the steps defined there in order whenever this skill runs.
</Workflow_Steps>

<Spec_Templates>
**MUST read [`fm-asbuilt.md`](fm-asbuilt.md) + use [`fm-skeleton.py`](fm-skeleton.py)** (both in this skill folder) — 장별(A-0~T) 작성 사양 + 가변 길이 openpyxl 빌더.

Requires local Python 3 + openpyxl (attempt `pip install openpyxl` if missing; if impossible, tell the user and offer a Markdown rendering as a degraded fallback).
</Spec_Templates>

<Agent_Composition>
Per-step model allocation. Each `Agent(...)` carries its own model (frontmatter or explicit override).

- **Main orchestrator (Opus 4.8)** — Steps 0, 1, 1.5, 2, 4.5, 5: opener orchestration, 인터페이스 트리거 판정, CBO context preload, 완전성 게이트, review loop.
- **Analysis (`sap-analyst` × 1, Opus 4.8, frontmatter)** — Step 3 primary dispatch: 파라미터 계약, 처리 분기, 데이터 접근, 커밋 경계, 예외 발생 조건, 호출자 사용 패턴을 전수 추출. 디스패치 프롬프트에 `<Non_Negotiable_Contract>` 계약 1·3을 그대로 복사해 넣는다.
- **Rendering (`sap-writer` × 1, Opus 4.8)** — Step 4: 빌더 스크립트 작성/채움.
- **Audit verification (`sap-critic` × 1, Opus 4.8, conditional)** — RFC/외부연계 FM(T장 포함 케이스)에서만: 인터페이스 계약과 예외 매트릭스가 소스의 구체적 라인을 근거로 하는지 검증. 내부 전용 FM은 생략.

All Agent dispatches pass `mode: "dontAsk"`.
</Agent_Composition>

<Output_Format>
```
Spec generated: Z_DOC_TO_EXTERNAL
Type: Function Module (그룹 ZXXFG100) · 인터페이스: 포함 (외부 URL 조립 + 연계 로그 감지)
Scope: 대상 FM + 그룹 인클루드 3개 · 형제 FM 0건
장: A-0~T (20장) · 파라미터 10 · FORM 3 · 텍스트 심볼 17 · 테이블 2 · 호출자 n
완전성 게이트: 통과 — 파라미터 10/10 · FORM 3/3 · 심볼 17/17 · 금지표현 0건
File: <출력 경로>\..._Technical Design_..._V1.0.xlsx

Next options:
  • "T장 인터페이스 항목을 정의서 서식에 맞춰 조정"
  • "형제 FM까지 그룹 전체로 확장"
  • "영문 버전 추가"
```
</Output_Format>

<MCP_Tools_Used>
- `SearchObject`, `GetObjectInfo`, `GetRevisions`
- `GetFunctionModule`, `ReadFunctionModule` — 대상 FM 본문 + 인터페이스 블록 + 속성(RFC 여부)
- `GetFunctionGroup`, `ReadFunctionGroup`, `GetIncludesList`, `GetInclude` — TOP / F01 / 로컬 클래스 인클루드
- `GetTextElement` — 텍스트 심볼 전량
- `GetTable`, `ReadTable`, `GetStructure`, `GetDataElement`, `GetDomain` — 딕셔너리 실측 (도메인 고정값 포함)
- `GetWhereUsed` — S장 호출자 목록
- `GetAbapAST`, `GetAbapSemanticAnalysis` — 구조 분석
- `GetClass` / `ReadClass` — 함수가 호출하는 커스텀 클래스 계약
</MCP_Tools_Used>

<Related_Skills>
- `/mzc-sap:program-to-spec` — 리포트/클래스/CDS/RAP 대상 (형제 스킬, 서식·규약 공유)
- `/mzc-sap:analyze-code` — code quality review (what's wrong)
- `/mzc-sap:create-program` — spec → new object (forward direction)
</Related_Skills>

<Data_Extraction_Safety>
Spec generation only reads **source code + DDIC metadata + where-used** — never `GetTableContents` / `GetSqlQuery`. No row data is extracted. 사용자가 샘플 데이터를 요청하면 거절하고 그 요청을 오픈 이슈에 기록한다.
</Data_Extraction_Safety>

Task: {{ARGUMENTS}}
