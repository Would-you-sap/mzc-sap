# Program → Spec — Workflow Steps

Referenced by `SKILL.md`. Follow these 6 steps (Step 0 through Step 5) whenever the skill runs.

**Step 0 — Socratic interview** (see `Socratic_Scope_Narrowing` section in `SKILL.md`)
**Default = As-Built TD** — Depth/Format/Audience는 묻지 않는다. Opener는 ONE bundled `AskUserQuestion`: **Language / 원본 문서(FD 또는 기존 TD·디벨롭 문서) 유무 / 실측 결과 유무 / 확정·이슈 유무** (MCP로 못 얻는 입력 수집). Object가 없거나 모호하면 Round 1 먼저.
Legacy L1~L4 경로는 사용자가 명시적으로 경량 스펙을 요청했을 때만 — 그 경우에만 기존 Audience/Format/Depth 질문과 Round 4 scope-trimming을 수행한다.

**Step 1 — Inventory** (auto, parallel MCP calls)
- `SearchObject` — confirm object + sub-type
- Metadata: `GetObjectInfo` — package, author, created/changed, transport

**Step 1.5 — CBO inventory lookup** (auto)
- Resolve `<PACKAGE>` from `GetObjectInfo` above.
- Ask the user one question: "Which module does package `<PACKAGE>` belong to? (SD / MM / PP / PM / QM / WM / TM / TR / FI / CO / HCM / BW / PS / Ariba)" — only if the module cannot be derived from `.mzc-sap/config.json` or the package's existing CBO folder.
- Check `.mzc-sap/cbo/<MODULE>/<PACKAGE>/inventory.json`.
  - **Exists** → Load it. When the analyst describes data sources, tables, or helper calls in Step 3, annotate each one that matches an inventory entry with its CBO role + one-line business purpose (e.g., "writes to `ZSD_ORDER_LOG` — append-only sales-order processing log"). This turns opaque Z-references in the spec into named reusable assets.
  - **Missing** → Print one line: "No CBO inventory at `.mzc-sap/cbo/<MODULE>/<PACKAGE>/`. Run `/mzc-sap:analyze-cbo-obj` first for richer spec annotations, or type `skip` to proceed."
- Persist the loaded entries to `.mzc-sap/specs/<OBJECT>/cbo-context.md` so sap-analyst and sap-writer consume it in Step 3.
- Source:
  - Report/Program: `GetProgFullCode` + `GetIncludesList` → iterate `GetInclude`
  - Class: `ReadClass` (all sections) + `GetLocalDefinitions` / `GetLocalMacros` / `GetLocalTestClass` / `GetLocalTypes`
  - Function Module: `ReadFunctionModule` + function group includes
  - CDS: `ReadView` + `GetMetadataExtension`
  - RAP: `Read BehaviorDefinition` + `Read BehaviorImplementation` + `Read ServiceDefinition` + `Read ServiceBinding`
- Screens / GUI Status / Text Elements (if report / module pool): `GetScreensList`, `GetGuiStatusList`, `GetTextElement`
- Structural: `GetAbapAST`, `GetAbapSemanticAnalysis`
- Enhancements (L3+): `GetEnhancements`, `GetEnhancementSpot`
- Where-Used (L4 only — fixed scope): `GetWhereUsed` against the main object **plus each screen**; filter callers to customer namespace `Z*` / `Y*` only. Skip standard SAP and add-on namespaces.

**Step 1.9 — Extended inventory (default — 모든 As-Built TD 실행; legacy L1~L4에서만 생략)**
As-Built TD needs source-to-document 1:1 fidelity — collect the FULL extraction set per `td-asbuilt.md` §1 mapping:
- Every include verbatim (TOP types/constants/data · SCR · CLS · PBO/PAI · F01 all FORMs)
- fieldcat FORM (column order, TEXT symbols, ref_table/field, special attrs)
- `GetTextElement` 전량, `GetScreensList`→screen attrs, `GetGuiStatusList`
- Each called custom FM: `ReadFunctionModule` — **풀 시그니처(OPTIONAL/DEFAULT/EXCEPTIONS 포함) + 내부 처리 요약(커밋 위치·사전검증 오류코드·권한 우회 플래그 등)**. 호출부에서 넘기는 값만으로 P장을 채우지 않는다. **sap-analyst가 툴 제약·오류로 실측하지 못했다고 보고하면 오케스트레이터(메인 스레드)가 직접 `ReadFunctionModule`로 보완 실측**하고 나서 Step 3로 넘어간다 (FM 내부 상세 누락으로 P장이 부실해지는 것을 방지).
- Each Z-table: `GetTable` full field list
- SELECT/INSERT/UPDATE/MODIFY 전수 목록 (3.테이블 목록 시트용)
Plus user-supplied inputs from the Step 0 opener (원본 문서 경로(FD/기존 TD), 실측 결과, 확정/이슈).

**Step 2 — Classify** (auto)
- Object archetype: ALV report / batch job / BDC / FM wrapper / CDS view / RAP BO / enhancement impl / utility class
- Drives which spec template is applied in Step 3.

**Step 3 — Delegate to sap-analyst + sap-writer** (+ sap-critic on L4)

Emit Phase Banner before each dispatch (see `SKILL.md` § Phase_Banner):

```
▶ phase=3.analyst · agent=sap-analyst · model=Opus 4.8
▶ phase=3.writer · agent=sap-writer · model=<Opus 4.8 for L1/L2 | Opus 4.8 override for L3/L4>
▶ phase=3.critic (L4 only) · agent=sap-critic · model=Opus 4.8
```

- **sap-analyst** (Opus 4.8, frontmatter) extracts: business purpose, inputs (selection screen / importing params), outputs (ALV cols / exporting params / OData entity), data sources (tables + CDS + BAPIs), main logic, error cases, authorization checks (`AUTHORITY-CHECK` statements). When `cbo-context.md` exists, the analyst cross-references every Z-object mentioned against the inventory and replaces opaque "Z-table" / "Z-class" labels with the inventory's documented role + business purpose.

  **전수 추출 계약 — 디스패치 프롬프트에 그대로 포함할 것 (SKILL.md § Non_Negotiable_Contract 계약 1의 실행 조항).** 이 단계에서 압축이 일어나면 이후 렌더링에서 복구할 수 없다. 따라서 analyst에게 다음을 명시적으로 지시한다:
  - "**요약하지 말고 전수 열거하라.** 유한 목록(FORM/METHOD 전체, 각 FORM의 처리 순서, 구조·내부테이블 필드, 텍스트 심볼, 메시지, FM 파라미터, OK 코드, 이벤트 블록, SELECT 문, 접근 테이블)은 하나도 빠뜨리지 말고 전부 반환한다."
  - "**'주요 ~', '~ 등', '이하 유사', '(생략)', '나머지는 동일' 금지.** 항목이 많으면 줄이지 말고 그대로 길게 반환하라 — 길이 제한보다 완전성이 우선이다."
  - "각 FORM/METHOD는 **이름 + 호출 위치 + 입출력 + 내부 처리 단계(조건·분기·계산식·DB 접근)** 를 실제 소스 순서대로 기술한다. '~을 처리한다' 수준의 한 줄 요약은 불합격이다."
  - "**소스가 유일한 근거다.** FD/기존 TD와 다르면 소스를 싣고 차이를 별도 목록으로 보고한다(추측·보정 금지)."
  - 반환 시 **자체 카운트**를 함께 제출: `FORM n개 / 필드 n개 / 텍스트심볼 n개 / 메시지 n개 / FM n개 / 테이블 n개` — Step 4.5 게이트의 기준값이 된다.
  - 출력이 한 번에 안 들어가면 **줄이지 말고 분할 반환**한다(파트 1/2/3…). 오케스트레이터는 전부 이어붙여 사용한다.
- **sap-writer** (Opus 4.8 base; **`model: "sonnet"` override for L3/L4 depth** — longer narrative + deeper cross-reference + stronger consistency requirement) renders into the chosen format (MD or Excel) at the chosen depth + language.
- **sap-critic** (Opus 4.8, frontmatter) gate (only if L4): verifies every claim cross-references a line range.

**Step 3.5 — Draw screens (legacy Markdown output only — 기본 경로에서는 항상 생략)**
As-Built TD embeds mockups INSIDE the workbook via the openpyxl builder (C/G/H/I/J장 인라인, 실측값) — no ASCII wireframes, no PNG pipeline.

Excel output inherits the two reference mockup PNGs already embedded in `asset/template_base.xlsx` (Selection screen at C4, ALV grid at C19 on the `입력 및 화면` sheet) — drivers must NOT regenerate them. Custom per-program PNG replacement is a separate user-triggered task (see [`spec-templates.md`](spec-templates.md) § Image Replacement).

For **Markdown output only**, render every Selection-Screen and output Screen / ALV as an ASCII wireframe inside fenced code blocks (character widths are uniform there):
- Reconstruct Dynpros from `GetScreen` / `ReadScreen` (`HEADER` + `FLOW_LOGIC` + field positions `LINE` / `COLUMN` / `LENGTH` / `HEIGHT`).
- Reconstruct Selection-Screens from `PARAMETERS` / `SELECT-OPTIONS` / `SELECTION-SCREEN BLOCK` statements.
- Reconstruct ALV output from the field catalog (columns + widths + headings).
- Show label + input box + F4-help marker `[▼]` + mandatory `*`.
- Optional Mermaid `flowchart TD` for screen-to-screen navigation.
- For GUI Status: short FKEY → FCODE → text table plus an ASCII toolbar bar.

For objects without UI (pure class, FM, CDS, RAP without screens), skip the wireframes — the Parameters table inside the Inputs section is enough.

**Step 4 — Render**

- **Default — As-Built TD (legacy L1~L4를 명시 요청한 경우가 아니면 항상 이 분기)**:
  1. **MUST read [`td-asbuilt.md`](td-asbuilt.md)** — 장별(A~R) 작성 사양·서식 규칙·운영 수칙의 전부.
  2. Copy [`td-skeleton.py`](td-skeleton.py) → `.mzc-sap/specs/_td/build_td_{OBJECT}.py`, fill every `[TODO]` from the Step 1.9 extraction (모든 표는 소스 추출값 — 추측 금지).
  3. Run `python build_td_{OBJECT}.py` → built-in `verify()` must pass (`2.Func Spec_` 장 순서 A-0~R 정확 / B열 wrap 0 / FORMS·SYMS·KEYOBJ_CHECK 전수 / [TODO] 잔존 0).
  4. Review loop = **edit the builder script and regenerate** — never hand-edit the generated xlsx (재현성).
  5. Requires Python 3 + openpyxl (`pip install openpyxl` if missing; if unavailable, tell the user and offer L2 template-clone fallback).
  template-clone / TR map / image-spec pipeline is NOT used on the default path.

- **Markdown**: single `.md` with H2 sections per spec dimension, tables for selection-screen / tables / methods / exits. See [`spec-templates.md`](spec-templates.md) for the section skeleton.

- **Excel (MANDATORY workflow — 양식 보존 + program-specific imagery, single entry point)**:

  > **Why clone + image swap?** Geometry (styles / borders / fonts / column widths / row heights / drawings) comes from `asset/template_base.xlsx` clone — that's what prevents the old throwaway-driver drift. Per-program data flows in through TWO inputs: (1) a TR (translation) map that replaces the template's English strings, and (2) an image-spec that drives the per-program Selection / ALV / Process-Flow mockups. Both run on every Excel spec — no opt-in trigger keywords. sap-writer's job is to produce both JSON files; one helper does the rest.

  Pipeline for each Excel-output spec:

  1. **sap-writer produces TWO JSON files**:
     - `.mzc-sap/specs/_tr/{OBJECT}-{YYYYMMDD}.tr.json` — flat `{ "English key": "한국어 값" }` map. Schema + slot semantics in [`spec-templates.md`](spec-templates.md) § Excel — Template-clone.
     - `.mzc-sap/specs/_img/{OBJECT}-{YYYYMMDD}.image-spec.json` — `renderScreenImages()` argument: `{ selection: {fields:[…]}, alv: {columns:[…], sampleRows:[…]}, processFlow: [string,…], lang }`. Exact key names in [`spec-templates.md`](spec-templates.md) § Image Replacement § Programmatic. Schema mistakes (e.g. `field` instead of `name`, array sampleRows instead of objects) silently render empty PNGs — verify by inspecting the resulting ALV byte size (~12 KB normal, ~1 KB = empty grid).
  2. **Run the single entry point**:
     ```bash
     node scripts/spec/build-spec.mjs <tr.json> <image-spec.json> <out.xlsx>
     ```
     Internally: `cloneTemplate(tr)` → `renderScreenImages(imageSpec)` → `swapImages(xlsxPath, …pngBuffers)`. Default output path is `.mzc-sap/specs/{OBJECT}-{YYYYMMDD}-{lang}.xlsx`. Pass `-` for the image-spec argument to skip image rendering and ship the text-only spec with the template's generic mockups (rare — only when no per-program imagery makes sense).
  3. **Verify the artifact** — output size ≈ 95–110 KB depending on PNG sizes. `unzip -l` lists `xl/sharedStrings.xml` + `xl/media/image1.png` + `image2.png` + `image3.png` + `xl/drawings/drawing3.xml` + `drawing4.xml`. Open in Excel and scan every sheet — geometry MUST match `asset/template_base.xlsx`, Sheet 3 shows the program-specific Selection + ALV, Sheet 4 shows the horizontal Process Flow under the heading.
  4. **Cleanup** — leave both JSON files in `_tr/` and `_img/` for traceability. Remove only ephemeral files (HUD probes, smoke tests).

  **Graceful degrade** — when no headless browser is on PATH (Chrome / Edge / Chromium not installed), `renderScreenImages` returns `null` per slot and `swapImages` skips them. The xlsx ends with template generic mockups on Sheet 3 and a blank Sheet 4 drawing — never crashes.

  **Zero external npm dependencies** — `build-spec.mjs` / `template-clone.mjs` / `image-swap.mjs` / `xlsx-zip.mjs` use only `node:fs` / `node:zlib` / `node:path` / `node:url`. Image rendering uses `screen-image-renderer.mjs` which shells out to a system headless browser; no npm modules.

  **Sheet order is fixed by `asset/template_base.xlsx`** — clone never reorders. The template ships with:
  1. `프로그램 개요` / Program Overview — Field/Value metadata (17 rows)
  2. `데이터 모델` / Data Model — Table/Access/Key Fields/Join Type/Notes (4 table slots + trailer)
  3. `입력 및 화면` / Inputs & Screens — Parameters (5 slots) + 5 warning rows + image anchors at C4 (Selection) / C19 (ALV)
  4. `처리 로직` / Processing Logic — #/Event/Step (12 step slots) + Process Flow Chart heading at B18 + horizontal flow image at B19
  5. `출력` / Output — Order/Field/Description/Length/Edit/Hidden (10 column slots)
  6. `권한` / Authorizations — Check/Object/Level/Implemented?/Notes (5 rows)
  7. `예외 처리` / Exceptions — Trigger/Mechanism/Message/Recovery (3 rows)

  **Image anchor extents are dynamic** — each `<xdr:ext>` is computed from the supplied PNG's IHDR (`px × 9525` EMU) so PNGs render at native aspect ratio without stretching. Sheet 3 anchors (drawing3.xml C4 + C19) are surgically updated by image name. Sheet 4 (drawing4.xml) is injected on demand because each program's flow chart differs (`xl/media/image3.png` + `<xdr:oneCellAnchor>` from B19 + `_rels/drawing4.xml.rels`).

**Step 4.5 — 완전성 게이트 (기본 경로 필수 · 통과 전 사용자에게 산출물을 제시하지 않는다)**

계약 1(무축약)은 선언만으로는 지켜지지 않는다. **기계적 카운트 대조로 강제**한다. 렌더링 직후, 사용자에게 보여주기 전에 오케스트레이터가 직접 실행한다:

1. **원천 카운트 산출** — 소스(MCP 실측 정본)에서 직접 센다:
   `FORM/METHOD` 정의 수 · 구조/내부테이블 필드 수 · 텍스트 심볼 수 · 메시지(MESSAGE 문) 수 · 호출 커스텀 FM 수 · 접근 테이블 수 · SELECT 계열 문 수 · 화면 수 · OK 코드 수
2. **문서 카운트 산출** — 생성된 산출물에서 같은 항목을 센다.
3. **대조** — 항목별로 `원천 n / 문서 n` 비교.
   - **일치** → 통과.
   - **문서 < 원천** → **불합격**. 누락분을 식별해 해당 장에 채워 넣고 재생성한 뒤 **다시 1번부터** 검사한다. 사용자에게 "누락이 있지만 제출"은 허용되지 않는다.
   - 의도적 축약(표준 INCLUDE 상속)은 해당 표에 원천이 명시돼 있을 때만 차감 없이 통과.
4. **금지 표현 스캔** — 산출물 전문에서 `주요 `, ` 등`, `이하 유사`, `(생략)`, `나머지는 동일`, `등을 처리`, `미제공`, `not provided` 를 검색한다. 적중 시 해당 위치를 실제 내용으로 대체 후 재검사 (전수 목록 위의 요약 문장에 쓰인 경우는 예외).
5. **게이트 결과 1줄 보고** — 예: `완전성 게이트 통과 — FORM 24/24 · 필드 118/118 · 심볼 63/63 · 메시지 17/17 · FM 5/5 · 테이블 12/12 · 금지표현 0건`.

> 이 게이트는 [`td-asbuilt.md`](td-asbuilt.md) §4 완전성 스팟체크의 실행 절차판이다. 카운트 불일치를 사용자가 발견해서 "누락 없나요?"라고 묻게 되면 이미 실패다.

**Step 5 — Review loop**
- **Step 4.5 게이트 통과 후에만 진입한다.** 게이트 결과 1줄을 먼저 제시한다.
- Show a table of contents + first section inline.
- Ask: "OK to finalize, or trim/expand a section?"
  - 사용자가 **축소**를 요청하면 따른다(사용자 재량). 하지만 **묻지 않은 축소는 금지** — 기본값은 항상 전수다.
- On confirm → write file → print absolute path.
