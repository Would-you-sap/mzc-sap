# MZC-SAP — Development Rules

This file is the **index** of development rules — NOT a payload to preload. Detailed rules live in `common/` and `exceptions/`. Consult files on demand per [`common/context-loading-protocol.md`](common/context-loading-protocol.md) — 4-tier model: **Tier 1** global mandatory safety baseline (always loaded: `data-extraction-policy`, `sap-version-reference`, `naming-conventions`, `context-loading-protocol`, `model-routing-rule`), **Tier 2** role-mandatory per agent group, **Tier 3** triggered reads, **Tier 4** per-task kit. Everything referenced below is MANDATORY for every mzc-sap session (agents, skills, direct user requests, pipelines).

## Development Standards — References

| Topic | Reference |
|---|---|
| Naming conventions (Z/Y prefixes, module prefix, includes, FGs, tables, DEs, DOs) | [`common/naming-conventions.md`](common/naming-conventions.md) |
| Field typing priority (Standard DE → CBO DE → new CBO DE → Data Type+Length; never `LIFNR CHAR 10`) | [`common/field-typing-rule.md`](common/field-typing-rule.md) |
| Function Module source convention (inline IMPORTING/EXPORTING/TABLES in FUNCTION statement; no placeholder, no shadow locals) | [`common/function-module-rule.md`](common/function-module-rule.md) |
| SAP version awareness (ECC vs S/4HANA — tables, TCodes, BAPIs, patterns) | [`common/sap-version-reference.md`](common/sap-version-reference.md) |
| ABAP release awareness (syntax availability per release, never emit newer features than `ABAP_RELEASE`) | [`common/abap-release-reference.md`](common/abap-release-reference.md) |
| Clean ABAP coding standards (paradigm-split) | shared baseline [`common/clean-code.md`](common/clean-code.md) + one of [`common/clean-code-oop.md`](common/clean-code-oop.md) or [`common/clean-code-procedural.md`](common/clean-code-procedural.md) chosen from the Phase 1B Paradigm dimension; also pulls in `constant-rule.md`, `text-element-rule.md`, `abap-release-reference.md` |
| Procedural FORM naming (screen-bound suffix) | [`common/procedural-form-naming.md`](common/procedural-form-naming.md) |
| OOP two-class split pattern | [`common/oop-pattern.md`](common/oop-pattern.md) |
| Include structure (Main + conditional includes) | [`common/include-structure.md`](common/include-structure.md) |
| ALV display rules | [`common/alv-rules.md`](common/alv-rules.md) |
| OK_CODE binding pattern (TOP decl + screen NAME + PAI FORM routing; never `CASE sy-ucomm`) | [`common/ok-code-pattern.md`](common/ok-code-pattern.md) |
| SPRO lookup protocol (consultant agents, IMG/Customizing) | [`common/spro-lookup.md`](common/spro-lookup.md) |
| Customization lookup protocol (existing Z*/Y* BAdI impl, CMOD, form-exits, appends — mandatory before recommending new enhancements/extensions) | [`common/customization-lookup.md`](common/customization-lookup.md) |
| Data extraction policy (blocklist rule, `acknowledge_risk` hard rule, refusal template) | [`common/data-extraction-policy.md`](common/data-extraction-policy.md) |
| Transport client rule (every `CreateTransport` must receive explicit `client` from `.mzc-sap/sap.env` SAP_CLIENT — never an implicit default) | [`common/transport-client-rule.md`](common/transport-client-rule.md) |
| Blocklist (per-category table lists) | [`exceptions/table_exception.md`](exceptions/table_exception.md) (index) + `exceptions/*.md` section files |
| Industry business-context references (14 industries) | [`industry/README.md`](industry/README.md) + `industry/*.md` |
| Country / localization references (16 countries + EU common) | [`country/README.md`](country/README.md) + `country/*.md` |
| Active modules — cross-module integration matrix (MM↔PS, SD↔CO, QM↔PP, …) | [`common/active-modules.md`](common/active-modules.md) |
| Context loading protocol (CLAUDE.md is an index; every dispatch declares its minimal context kit) | [`common/context-loading-protocol.md`](common/context-loading-protocol.md) |
| Model routing (Sonnet for reads + repetitive bulk; Opus for novel code, cross-file reasoning, ambiguity) | [`common/model-routing-rule.md`](common/model-routing-rule.md) |

Before any work: verify `.mzc-sap/config.json` exists and contains `sapVersion`, `abapRelease`, `industry`. Every recommendation, piece of generated code, and tool invocation must respect those fields.

## Critical Rules (summary — full text in referenced files)

1. **Custom objects use `Z`/`Y` prefix.** Full rules: `common/naming-conventions.md`.
2. **Match SAP version and ABAP release.** Never use S/4-only tables on ECC or syntax newer than the configured `abapRelease`. Full rules: `common/sap-version-reference.md`, `common/abap-release-reference.md`.
3. **Transport discipline.** Every change goes on a transport. Description format: `[MODULE] [Action] [Object] - [brief]`. Never release with syntax errors or inactive objects. Every `CreateTransport` call must receive an explicit `client` parameter resolved from `.mzc-sap/sap.env` SAP_CLIENT (full rule: `common/transport-client-rule.md`).
4. **Activate after every change.** Run `GetAbapSemanticAnalysis` for syntax, then `GetInactiveObjects` to confirm no leftovers. Follow Clean ABAP conventions: `common/clean-code.md` (shared) + the paradigm-specific companion (`clean-code-oop.md` OR `clean-code-procedural.md`).
5. **Data extraction is gated.** Before any `GetTableContents` / `GetSqlQuery`: consult `exceptions/table_exception.md` and `common/data-extraction-policy.md`. Schema/DDIC (`GetTable`, `GetStructure`, `GetView`, `GetDataElement`, `GetDomain`) is always allowed.
6. **`acknowledge_risk` requires explicit user affirmative** (`yes` / `승인` / `authorize` / `approve` / `proceed` / `confirmed`). Ambiguous commands (`뽑아봐`, `try it`, `pull it`, `my mistake`) are NOT authorization. Per-call, per-table, per-session — never carries over. Full protocol: `common/data-extraction-policy.md` → "The `acknowledge_risk` Parameter — HARD RULE".
7. **Industry context matters.** For config analysis / business process design / Fit-Gap: load the project's `industry/<key>.md` (from `config.json` → `industry` or `sap.env` → `SAP_INDUSTRY`). If unset, ask the user.
8. **Country / localization context matters.** For tax, e-invoicing, banking, statutory reporting, date/number formats: load the project's `country/<iso>.md` (from `config.json` → `country` or `sap.env` → `SAP_COUNTRY`, ISO alpha-2 lowercase: `kr`, `us`, `de`, `eu-common`, …). Multi-country projects load every relevant file and flag cross-country touchpoints (intercompany, intra-EU VAT, transfer pricing). If unset, ask the user.

Enforcement: L1 agent instructions → L2 this file → L3 `PreToolUse` hook (`scripts/hooks/block-forbidden-tables.mjs`) → L4 MCP server upstream guard.

## Plugin Usage

### Skills (`/mzc-sap:` prefix)
- `/mzc-sap:setup` — Initial plugin setup + SPRO config generation (auto-invokes `trust-session`)
- `/mzc-sap:create-program` — Full ABAP program pipeline (Phase 0–8) with execution-mode gate (auto/manual/hybrid) and parallel Phase 4/6; auto-invokes `trust-session` at Phase 1; ALV query reports, editable ALV reports and function modules / RFCs take the template path (`skills/create-program/template-path.md`) and start from the system-verified sources under `skills/create-program/templates/`
- `/mzc-sap:create-object` — Single ABAP object creation (auto-invokes `trust-session`)
- `/mzc-sap:program-to-spec` — Reverse-engineer a program into a spec artifact
- `/mzc-sap:function-to-spec` — Reverse-engineer a Function Module into an As-Built Technical Design spec (auto-includes an interface chapter when RFC / external-integration usage is detected)
- `/mzc-sap:plan-to-spec` — Forward direction: turn pre-implementation planning text (meeting notes, draft requirement docs) into a development-ready Functional Spec Excel, with live-data verification of every mentioned object; ships a fill-in requirements guide (`plan-guide.md`) when no planning text is supplied; the workbook uses a SAP GUI Quartz-based format (`fd-skeleton.py`) with selection-screen / result-screen / popup images captured from the `sapgui-mockup` mockup and SE11 panels drawn in cells; DDIC creation steps carry SE11 input-value tables (domain and data element descriptions, field labels, currency / quantity reference fields)
- `/mzc-sap:analyze-code` — Static code review (auto-invokes `trust-session`)
- `/mzc-sap:compare-programs` — Business-angle side-by-side comparison of 2–5 ABAP programs sharing the same scenario but differing by module / country / persona (reader = consultant) → `.mzc-sap/comparisons/*.md` (auto-invokes `trust-session`)
- `/mzc-sap:analyze-symptom` — Dump/error root-cause analysis (auto-invokes `trust-session`)
- `/mzc-sap:analyze-cbo-obj` — Inventory a CBO package → save frequently-used Z objects to `.mzc-sap/cbo/<MODULE>/<PACKAGE>/` for reuse by `create-program` / `program-to-spec` (auto-invokes `trust-session`)
- `/mzc-sap:ask-consultant` — Direct user-facing Q&A with a module consultant agent (SD/MM/FI/CO/PP/PS/PM/QM/TR/HCM/WM/TM/BW/Ariba/BC). Auto-routes by keywords, answers against the configured SAP environment. Read-only (no writes, no row extraction).
- `/mzc-sap:team` — Parallel multi-agent orchestration
- `/mzc-sap:deep-interview` — Socratic interview to crystallize a spec before code generation
- `/mzc-sap:release` — CTS transport release workflow
- `/mzc-sap:humanize-ko` — Korean AI-tell remover (derived from im-not-ai). Always-on for Korean documents: SessionStart injects the generation-time absolute rules, `humanize-posttool.mjs` gates every `.md/.txt` Write/Edit, `humanize-stop.mjs` gates long Korean chat answers. Explicit call rewrites an existing text with `scripts/humanize/ai-tell-check.mjs` + `change-rate.mjs` as the judges
- `/mzc-sap:sap-guide-docx` — Korean user manual / report guide in SAP help-portal guide style: write a markdown manuscript (front matter, `> 스크린샷` placeholders with width/crop hints), draw decision flows from JSON (`flow_diagram.py`), then `scripts/build.py` builds the .docx via `md2docx.js` + Word COM (cover with logo, TOC page, chapter-per-page, SAP standard tables), auto-fits page breaks by shrinking pushed figures, renders page PNGs and prints the screenshot / open-question hand-off lists. Windows + Word required Screenshot callouts (red frames + numbered circles) via `scripts/annotate_shot.py`; capture-request checklist in `references/capture-guide.md`.
- `/mzc-sap:sap-diagram` — SAP Process Navigator-style process diagrams (horizontal lanes, blue tasks, yellow pool strip, grey-blue orthogonal arrows) for user manuals / design docs: describe lanes, phases, nodes, edges, bands and legend in JSON, then `scripts/sap_diagram.py --png` lays it out and renders SVG + 2x PNG via headless Chrome; style tokens in `references/sap-style.md`. Decision-flow (top-down verdict) diagrams stay with `sap-guide-docx/flow_diagram.py`
- `/mzc-sap:sapgui-mockup` — Pre-development screen mockups that look like real SAP GUI (Signature + Quartz + Horizon themes, switchable): write a `MOCK` config (selection screen by dynpro column and DDIC length, ALV columns / colours / totals / subtotals, hierarchy rows, view variants, toolbar buttons with confirm / value / result popups, design notes kept outside the SAP frame) from `assets/template.src.html`, then `scripts/build_single.py` inlines the kit into one HTML and `scripts/render_check.py` captures per-theme / per-state PNGs via headless Chrome or Edge, `scripts/capture_screens.py` crops the SAP window or a popup into 2x PNGs for documents; `scripts/find_icon.py` looks up SAP GUI icon names by meaning or ABAP icon constant. Values measured from SAP GUI 8.00 theme resources, the SAP GUI 8.10 `Horizon.h` theme definition and S4H screenshots (`references/calibration.md`). Windows + SAP GUI fonts required; internal use only
- `/mzc-sap:design-lead` — Consultant-less design lead: takes meeting notes / transcripts / chat logs / one-line change requests, splits them into an agenda table (scope: this development / another program or module / business action; status: confirmed / agreed / open / idea), asks the user to confirm the agreed items in one go, verifies facts against system data before designing (fill rates, row types, links from both sides), then drives design → implementation → verification with light decision records (`assets/records/`). Small changes take a one-answer fast path. References: `intake.md`, `fact-check.md`, `delivery.md`, `cases.md`. Hands off to `sapgui-mockup` / `plan-to-spec` / `create-program` where they fit
- `/mzc-sap:mcp-setup` — MCP ABAP ADT server configuration guide
- `/mzc-sap:sap-option` — View and edit `.mzc-sap/sap.env` (credentials, industry, blocklist profile, HUD limits)
- `/mzc-sap:check` — Diagnose plugin / MCP / SAP connection health
- `/mzc-sap:add-system` — Add a new SAP system (profile) via a local web form (wraps `sap-profile-cli add`); form-based alternative to the setup wizard's profile step
- `/mzc-sap:trust-session` — INTERNAL-ONLY — session-wide MCP permission bootstrap; direct invocation is rejected

### Agents
- Core: `sap-analyst`, `sap-architect`, `sap-code-reviewer`, `sap-critic`, `sap-debugger`, `sap-doc-specialist`, `sap-executor`, `sap-planner`, `sap-qa-tester`, `sap-writer`
- Discovery: `sap-stocker` — CBO inventory / where-used graph / reusable object cataloging (Sonnet, R/O SAP + R/W on `.mzc-sap/cbo/`). Consumed by `/mzc-sap:analyze-cbo-obj`, `/mzc-sap:create-program` (CBO reuse gate), and module consultants via their `<CBO_Stocking_Delegation>` block.
- Basis: `sap-bc-consultant`
- Module consultants: `sap-sd-`, `sap-mm-`, `sap-pp-`, `sap-pm-`, `sap-qm-`, `sap-wm-`, `sap-tm-`, `sap-tr-`, `sap-fi-`, `sap-co-`, `sap-hcm-`, `sap-bw-`, `sap-ps-`, `sap-ariba-consultant`

### SPRO Config Reference
`configs/{MODULE}/` contains `spro.md`, `tcodes.md`, `bapi.md`, `tables.md`, `enhancements.md`, `workflows.md` per module. Consultant agents consult these + `common/spro-lookup.md` before IMG answers.

### MCP Server (mcp-abap-adt)
All SAP interactions go through the MCP ABAP ADT server (150+ tools):
- CRUD: `CreateClass` / `UpdateClass` / `GetClass` / `DeleteClass` (and every DDIC/runtime object type)
- Analysis: `GetAbapAST`, `GetAbapSemanticAnalysis`, `GetWhereUsed`
- Runtime: `RunUnitTest`, `GetUnitTestResult`, `RuntimeAnalyzeDump`
- System: `GetTableContents`, `GetSqlQuery` (gated — see rule 5/6 above)
- Transport: `CreateTransport`, `GetTransport`, `ListTransports`
