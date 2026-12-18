---
name: mzc-sap:program-to-spec
description: Reverse-engineer an ABAP program into a specification. DEFAULT output = As-Built Technical Design Excel (재구현 가능 수준, td-asbuilt.md). Lighter L1~L4 specs only on explicit user request.
level: 2
---

# MZC-SAP Program → Specification

Reads an existing ABAP program (Report / Module Pool / FM Group / Class / CDS / RAP) via MCP, runs structural + semantic analysis, then produces a Specification artifact. **Default deliverable = As-Built Technical Design Excel** — 재구현 가능 수준(데이터 사전·필드카탈로그·FM 계약·실측 목업 포함, `td-asbuilt.md`). Legacy Markdown/Excel light specs (L1~L4) are produced only on explicit request.

<Purpose>
Turn legacy or unfamiliar ABAP objects into a reviewable Functional/Technical Spec for handover, documentation audit, AMS transition, refactoring preparation, or compliance artifacts. Unlike `analyze-code` (quality-focused), this skill is **documentation-focused**: it describes what the program DOES, not what's wrong with it.
</Purpose>

<Non_Negotiable_Contract>
**이 세 계약은 사용자가 매번 말하지 않아도 항상 적용된다. 스킬 진입 즉시 발효되며, 모든 하위 에이전트 디스패치에 그대로 전달해야 한다.** (사용자가 "축약 없이", "누락 없이", "소스가 최신" 같은 문구를 반복 입력하게 만드는 것 자체가 이 스킬의 실패다.)

**계약 1 — 무축약·전수(全數).** 모집단이 유한한 목록은 **전부** 싣는다: FORM/METHOD 루틴, 구조·내부테이블 필드, 텍스트 심볼, 메시지, FM 파라미터, OK 코드, 이벤트 블록, 화면 필드, 접근 테이블, SELECT 문. "주요 N개", "~ 등", "이하 유사", "(생략)", 분류 요약으로 **대체 금지** — 요약은 전수 목록 *위에 얹는 것*이지 대체가 아니다. 로직이 길다는 것은 축약의 사유가 아니라 **분할 서술의 사유**다(장·섹션을 늘려서 담는다). 유일한 예외는 표준 INCLUDE/딕셔너리 상속분이며, 그때도 "(INCLUDE) STRUCTURE XXX — 전 필드 상속"처럼 축약 사실과 원천을 해당 표에 명시한다. 전체 원칙: [`td-asbuilt.md`](td-asbuilt.md) §0-4.

**계약 2 — 소스가 진실, 원본 문서는 보조.** FD·기존 TD·요청서는 **배경과 서식의 출처**일 뿐, 동작의 근거가 아니다. 프로그램은 FD 작성 이후 여러 차례 개정되었을 수 있으므로 **구현된 소스가 항상 최신**이다. 충돌 시 소스를 싣고, 차이는 버리지 말고 확정 사항(S-2)에 "FD 기재 X → 구현 Y (구현 기준)"으로 채번 기록한다. FD에만 있고 소스에 없는 기능은 "미구현"으로 명시한다. 절차: [`td-asbuilt.md`](td-asbuilt.md) §5-7.

**계약 3 — 합격 기준은 "이 문서만 보고 업무·재구현이 가능한가".** 독자는 이 프로그램을 처음 보는 해당 모듈 실무자다. 읽는 사람이 소스를 다시 열어야 한다면 실패다. 문서 산출 전 **완전성 게이트**(`workflow-steps.md` Step 4.5)를 반드시 통과시킨다 — 통과 전에는 사용자에게 산출물을 제시하지 않는다.

> 이 계약들은 사용자가 명시적으로 경량 스펙(L1~L4, "빠른 요약")을 요청한 경우에만 완화된다. 기본 경로(As-Built TD)에서는 협상 대상이 아니다.
</Non_Negotiable_Contract>

<Response_Prefix>Every response triggered by this skill MUST begin with `[Model: <main-model> · Dispatched: <sub-summary>]` per [`../../common/model-routing-rule.md`](../../common/model-routing-rule.md) § Response Prefix Convention.</Response_Prefix>

<Phase_Banner>Multi-phase skill. Before each `Agent(...)` dispatch, emit `▶ phase=<id> (<label>) · agent=<name> · model=Opus 4.8` per [`../../common/model-routing-rule.md`](../../common/model-routing-rule.md) § Phase Banner Convention.</Phase_Banner>

<Team_Mode>**No teamMode integration.** program-to-spec targets a single object (one program / class / FM group / CDS / RAP BO) and performs read-only structural extraction — no cross-module synthesis, no authoring conflict, no incident triage. See [`../../docs/team-consultation-architecture.md`](../../docs/team-consultation-architecture.md) § 6 gating logic. Future extension: if a target's `GetWhereUsed` graph spans ≥ 2 modules AND user picks L4 depth, Type A (module consultants annotating cross-module concerns in Step 3) could be added — not in current scope.</Team_Mode>

<Use_When>
- User says "program to spec", "reverse engineer", "make a spec", "document this program", "functional specification", "technical specification", "generate a specification"
- User says "TD", "Technical Design", "As-Built 문서", "재구현 가능한 스펙", "FD를 TD로" — 모두 기본 경로(As-Built TD)와 동일
- Knowledge transfer / handover of legacy ABAP to another team
- Preparing a refactoring or rewrite (need to capture as-is behavior)
- Compliance / audit requires a written spec for custom code
- Building a WRICEF inventory with detailed per-object specs
</Use_When>

<Do_Not_Use_When>
- User wants a **code quality review** → `/mzc-sap:analyze-code`
- User wants to **create a new** program from a spec → `/mzc-sap:create-program`
- User wants to **fix** the program → direct MCP `Update*` calls or re-run `/mzc-sap:create-program`
- Object does not exist yet
</Do_Not_Use_When>

<Local_Input_Discovery>
**Step 0 이전에 자동 실행. 사용자가 경로를 설명하지 않아도 첨부물을 스스로 찾는다.**

사용자 메시지 / `ARGUMENTS` 안에 파일 경로·폴더 경로·문서 파일명이 언급되면 **되묻지 말고 즉시 수집**한다:

| 감지 대상 | 처리 |
|---|---|
| `.xlsx` / `.xls` (예: `..._Program Spec_..._V<n>.xlsx`) | **원본 문서**(FD/Program Spec/기존 TD)로 확정 → 서식 시그니처 추출(§1.5) + A-0 업무배경 + 확정 이력·실측값의 출처. Step 0 질문 2를 **묻지 않고** "감지됨"으로 처리 |
| 디렉토리 경로 (예: `...\<PROGRAM_ID>` 하위) | **구현 소스 스냅샷**으로 확정 → 하위 파일 **전량 열거 후 전부 읽는다**(메인/INCLUDE/화면/텍스트 등). 일부만 읽고 넘어가지 않는다 |
| `.txt` / `.abap` / `.md` 소스 파일 | 구현 소스로 취급, 위와 동일 |
| 이미지/스크린샷 | 실측 결과로 취급 → 목업·테스트 시트 실측값 |

**로컬 소스와 MCP 실측의 관계**: 서버 접속이 가능하면 MCP(`GetProgFullCode` 등)를 **정본**으로 삼고 로컬 스냅샷은 대조용으로 쓴다(로컬이 옛 복사본일 수 있음). 서버 접속이 불가하거나 대상이 서버에 없으면 로컬 스냅샷을 정본으로 삼고, 그 사실을 문서 개요에 1줄 명시한다. **양쪽이 다르면 차이를 확정 사항(S-2)에 기록**한다.

감지 결과는 진행 전 1줄로 요약해 보여준다 — 예: `입력 감지: FD 1건(..._V<n>.xlsx) · 소스 폴더 1건(<PROGRAM_ID> 하위 12개 파일) · 정본=MCP 실측`.
</Local_Input_Discovery>

<Session_Trust_Bootstrap>
**MANDATORY — runs as Step 0a before any MCP call or user interaction.**

Invoke `/mzc-sap:trust-session` with `parent_skill=mzc-sap:program-to-spec` to pre-grant MCP tool + file-op permissions (eliminates per-tool prompts during structural reads + screen rendering pipeline).

- If `.mzc-sap/session-trust.log` already has a line within the last 24h, skip silently.
- Otherwise run it and surface the one-line confirmation.
- All `Agent` dispatches within this skill MUST pass `mode: "dontAsk"`.

Full spec: see [`../trust-session/SKILL.md`](../trust-session/SKILL.md).
</Session_Trust_Bootstrap>

<Socratic_Scope_Narrowing>
**Default = As-Built TD (최소 기준).** 이 스킬의 기본 산출물은 재구현 가능 수준의 As-Built Technical Design 엑셀이다 — 렌더링 사양은 [`td-asbuilt.md`](td-asbuilt.md). **Depth / Format / Audience는 묻지 않는다** (각각 As-Built TD / Excel(openpyxl 가변 빌더) / Both 고정). L1~L4 경량 스펙은 사용자가 명시적으로 요청할 때만("빠른 요약", "markdown 한 장", "L2로 가볍게") legacy 경로로 진입한다.

**Default opener — bundled `AskUserQuestion`** (MANDATORY when the target object is already supplied in `ARGUMENTS`). ONE call, four questions — MCP로 얻을 수 없는 입력을 수집한다.

> **이미 감지된 항목은 묻지 않는다.** `<Local_Input_Discovery>`가 FD/기존 TD(xlsx)나 소스 폴더를 이미 찾았다면 질문 2를 **생략**하고 감지 결과를 그대로 사용한다. 스크린샷·실행결과가 첨부돼 있으면 질문 3도 생략한다. 사용자가 이미 제공한 정보를 되묻는 것은 이 스킬의 실패다 — 남은 질문만 물어라(전부 감지됐다면 질문 없이 바로 진행).

| # | Header | Question | Options (Recommended first) |
|---|--------|----------|-----------------------------|
| 1 | Language | Output language? | 사용자 현재 언어를 첫 옵션으로 승격 "(Recommended)" · Korean · English · Japanese |
| 2 | 원본 문서 | 원본 FD/Program Spec **또는 기존 TD·디벨롭 문서**(xlsx)가 있습니까? (서식 계승 + A장 요구사항 원출처 + **확정 이력·실측값·FM 상세의 원천**) | 있음 — 경로는 Other로 입력 (Recommended) · 없음 — 스켈레톤 기본 서식 사용 |
| 3 | 실측 결과 | 실행 결과(ALV 내보내기/스크린샷)를 제공할 수 있습니까? | 제공 — 목업·테스트 시트에 실측값 사용 (Recommended) · 없음 — 목업에 "예시값" 명시 표기 |
| 4 | 확정/이슈 | 컨설턴트 확정 사항·오픈 이슈 목록이 있습니까? (소스 주석은 확정 '이전' 스냅샷 — 협의 결과는 문서/사용자에게만 있다) | 있음 — 제공 · 없음 — 대화 중 수집해 1. 개요 시트(4. 오픈 이슈)에 기록 |

> 질문 2의 원본 문서는 FD만이 아니다 — **전임 TD·리뷰하며 디벨롭한 문서·정의서** 전부 해당한다. 이 문서들은 서식뿐 아니라 확정 이력(계정·전표유형 확정 등)·실측 검증값·FM 내부 상세의 원천이므로, "FD는 없지만 이전 버전 TD가 있다"는 케이스를 반드시 끌어내야 한다 (이 질문 문구를 빠뜨리면 확정 이력·실측값이 통째로 누락되기 쉽다).

출력 경로는 기본값(원본 문서 폴더, `..._Technical Design_..._V1.0.xlsx`)을 쓰며, 다르게 원하면 사용자가 Other로 지정한다.

**Round 1 — Target object (only if ARGUMENTS did not supply it)**
- "Which object? (program / FM group / class / CDS / RAP BO name)"
- Verify via `SearchObject`. If ambiguous, list candidates.

**Legacy depth ladder — 사용자가 명시적으로 경량 스펙을 요청한 경우에만 사용**
| Depth | Contains |
|-------|----------|
| **L1 — Quick Spec** | Purpose, inputs, outputs, main logic steps |
| **L2 — Standard Spec** | L1 + inputs & screens, data model, authorizations, outputs, exceptions, subroutine/method signatures |
| **L3 — Deep Technical** | L2 + SQL inventory, BAdI / exit list, performance notes |
| **L4 — Audit-grade** | L3 + line-level cross-references, where-used (`Z*`/`Y*` callers), risk register, transport history |
| **(기본) As-Built TD** | 6시트: 표지·**개요(개정이력·프로그램 개요·확정 사항·오픈 이슈)**·**`2.Func Spec_`(목차 → 용어 범례 → A-0~R 순차 단일시트: 업무배경·구현개요·Flow 도식·선택화면/ALV 목업·조회·계산·필드매핑·핵심 처리 로직·메시지·FORM·데이터 사전·필드카탈로그·이벤트·GUI·FM 계약·Z테이블·텍스트 심볼 전량)**·테이블 목록·테스트 Data·(Opt.)유의사항 — 빌더 [`td-skeleton.py`](td-skeleton.py), 사양 [`td-asbuilt.md`](td-asbuilt.md). 템플릿 제공 시 서식 정밀 계승(§1.5)·FD 지연 도착 시 대사(§5-7) 필수 |

**Where-Used scope (L4 legacy only — fixed default, no interactive prompt)**
- Target = main object + each of its screens. Caller filter = `Z*` / `Y*` only. Rendered section header MUST repeat this scope.

**Stop condition**: opener answered (or user says "defaults") → proceed. Legacy 경로에서는 기존 규칙대로 ambiguity ≤3까지 좁힌다.
</Socratic_Scope_Narrowing>

<Workflow_Steps>
The 6-step workflow (Step 0 Socratic → Step 5 Review) lives in a companion file to keep this skill doc short.

**MUST read `workflow-steps.md`** (in this skill folder) and execute the steps defined there in order whenever this skill runs.
</Workflow_Steps>

<Spec_Templates>
The Markdown L2 skeleton and the Excel sheet-naming convention live in a companion file.

**Default (As-Built TD)**: **MUST read `td-asbuilt.md` + use `td-skeleton.py`** (both in this skill folder) — variable-length openpyxl builder. Requires local Python 3 + openpyxl (attempt `pip install openpyxl` if missing; if impossible, tell the user and offer the legacy template-clone as a degraded fallback).

**Legacy L1~L4 only**: read `spec-templates.md` (template-clone / TR map / image pipeline) when the user explicitly requested a light spec.
</Spec_Templates>

<Agent_Composition>
Per-step model allocation. Skill frontmatter pins the main thread to Sonnet; each `Agent(...)` carries its own model (frontmatter or explicit override).

- **Main orchestrator (Opus 4.8)** — Steps 0, 1, 1.5, 2, 5: Socratic interview orchestration, object classification routing, CBO context preload, Step 5 review loop. State tracking across depth / format / language dimensions needs Sonnet headroom.
- **Analysis (`sap-analyst` × 1, Opus 4.8, frontmatter)** — Step 3 primary dispatch: extracts business purpose, inputs, outputs, data sources (including CBO-annotated Z-references when `cbo-context.md` exists), main-logic narrative, authorization checks, error cases. One dispatch covers all narrative dimensions to keep context continuous.
- **Rendering (`sap-writer` × 1)** — Step 3 second dispatch (or Step 4 render invocation):
  - **L1 / L2 depth** → **Opus 4.8** base (frontmatter). Pure templating from structured analyst output.
  - **L3 / L4 depth** → **Opus 4.8** override (`model: "sonnet"`) — longer narrative + deeper cross-reference + stronger consistency requirement.
  - **Excel output** — writer's deliverable is TWO JSON files consumed by `scripts/spec/build-spec.mjs`:
    1. **TR (translation) map** — `English source string → target-language replacement` mapping; schema + slot semantics in `spec-templates.md` § Excel — Template-clone.
    2. **image-spec.json** — `{selection, alv, processFlow, lang}` per-program image data; exact key names + sample values in `spec-templates.md` § Image Replacement. Drives the Sheet 3 Selection/ALV mockups + Sheet 4 horizontal Process Flow PNG.
    Writer does NOT generate workbook styles, drivers, geometry, or PNGs directly — `asset/template_base.xlsx` supplies geometry, `build-spec.mjs` does clone + render + swap in one shot. Depth-driven model override still applies (Sonnet for L3/L4 because the warning-row and processing-step narrative is longer).
- **Audit verification (`sap-critic` × 1, Opus 4.8, frontmatter, conditional L4 only)** — Step 3 gate: verifies every claim in the rendered spec cross-references a concrete line range in source. Skip for L1 / L2 / L3.

All Agent dispatches pass `mode: "dontAsk"` (trust-session granted in Step 0a).
</Agent_Composition>

<Output_Format>
```
Spec generated: ZSDR_OPEN_ORDER_ALV
Depth: L2 Standard · Format: markdown · Lang: ko
Sections: 9 · Tables referenced: 6 · Screens: 1 · GUI status: 1
File: .mzc-sap/specs/ZSDR_OPEN_ORDER_ALV-20260414-ko.md

Top-level summary:
  Report that lists open sales orders by Sales Organization and date range and displays them via ALV.
  Main tables: VBAK, VBAP, VBUK, KNA1 (+ CDS I_SalesOrder).
  Authorizations: S_TCODE=ZSDR01, S_TABU_DIS=VBAK.

Next options:
  • "Regenerate as Excel"
  • "Extend to L4 with Where-used"
  • "Add an English version"
```
</Output_Format>

<MCP_Tools_Used>
- `SearchObject`, `GetObjectInfo`
- `GetProgFullCode`, `GetIncludesList`, `GetInclude`
- `ReadClass`, `ReadFunctionModule`, `ReadInterface`, `ReadView`
- `Read BehaviorDefinition`, `Read BehaviorImplementation`, `Read ServiceDefinition`, `Read ServiceBinding`
- `GetLocalDefinitions`, `GetLocalMacros`, `GetLocalTestClass`, `GetLocalTypes`
- `GetScreensList`, `GetGuiStatusList`, `GetTextElement`
- `GetMetadataExtension`
- `GetAbapAST`, `GetAbapSemanticAnalysis`
- `GetWhereUsed`, `GetEnhancements`, `GetEnhancementSpot`
</MCP_Tools_Used>

<Related_Skills>
- `/mzc-sap:analyze-code` — code quality review (what's wrong)
- `/mzc-sap:create-program` — spec → new program (forward direction)
- `/mzc-sap:deep-interview` — requirement clarification for new builds
</Related_Skills>

<Data_Extraction_Safety>
Spec generation only reads **source code + DDIC metadata + where-used** — never `GetTableContents` / `GetSqlQuery`. No row data is extracted. The blocklist hook is respected if the user asks for sample data (refuse and document the request in the `Risk` sheet instead).
</Data_Extraction_Safety>

<Inputs_And_Screens_Rendering>
**xlsx output — always-on pipeline (clone + program-specific imagery):** every xlsx spec runs `scripts/spec/build-spec.mjs <tr.json> <image-spec.json> <out.xlsx>`. The helper clones `asset/template_base.xlsx` (geometry / styles / fonts / column widths / row heights / image anchors — all preserved), renders three program-specific PNGs from `image-spec.json`, then swaps them into the cloned xlsx with dynamic `<xdr:ext>` extents (no stretching). Three image slots are populated on every spec:
- **Sheet 3 Selection** (`xl/media/image2.png` at C4) — driven by `image-spec.json.selection`
- **Sheet 3 ALV** (`xl/media/image1.png` at C19) — driven by `image-spec.json.alv`
- **Sheet 4 Process Flow** (`xl/media/image3.png` at B19, horizontal layout) — driven by `image-spec.json.processFlow` (each program has a different flow, so `drawing4.xml` is injected on demand from a blank template container)

**Graceful degrade**: if no headless browser is on PATH, `renderScreenImages` returns `null` per slot and `build-spec.mjs` keeps the template mockups for that slot — never crashes.

**No trigger keywords required.** Image rendering is part of the default Excel pipeline because each program has unique selection screens, ALV layouts, and flow charts. Drift risk applies only to geometry regression (the old throwaway-driver problem) and image swap only touches drawing extents + PNG bytes, not geometry.

**Markdown output — unchanged:** continue emitting ASCII wireframes inside fenced code blocks (Step 3.5 in `workflow-steps.md`). ASCII wireframes never go in xlsx cells.
</Inputs_And_Screens_Rendering>

Task: {{ARGUMENTS}}
