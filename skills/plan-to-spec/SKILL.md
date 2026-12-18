---
name: mzc-sap:plan-to-spec
description: 설계방안 기획 텍스트(회의록·메모·원본 요구 문서)를 기반으로 신규 개발의 Functional Spec(Program Spec/개발 요청서) Excel을 작성한다. program-to-spec/function-to-spec의 역방향(구현 전 설계) — 실데이터 검증을 거쳐 조회 경로·조건·기대값까지 확정한 "개발 착수 가능" 수준의 FD를 산출.
level: 2
---

# MZC-SAP Plan → Functional Spec

기획 단계의 **텍스트 입력**(회의록, 클로바노트, 업무 측 초안 문서, 채팅 요약)을 받아, 프로젝트 표준 양식의 **Functional Spec Excel**을 산출한다. `function-to-spec`이 "구현된 소스 → 문서"라면 이 스킬은 **"요구 텍스트 → 구현 전 설계 문서"** — 원조 산출물은 ZMM_GET_FIRST_SALE_COST FD(2026-08, First Sale 매입금액 산출)이며 그 작성 과정에서 검증된 규약을 그대로 따른다.

<Purpose>
기획 텍스트는 불완전하다 — 존재하지 않는 테이블·필드를 지목하고, 기간 기준·예외 처리를 정하지 않은 채 산식만 말한다. 이 스킬의 본질은 받아쓰기가 아니라 **검증과 확정**이다: 언급된 모든 오브젝트를 실측하고, 조회 경로를 실데이터로 재현하고, 미확정을 채번된 질문으로 만들어 사용자/업무와 확정한 뒤, 개발자가 이 문서만 보고 착수할 수 있는 FD를 만든다.
</Purpose>

<Non_Negotiable_Contract>
**이 네 계약은 사용자가 매번 말하지 않아도 항상 적용된다. 스킬 진입 즉시 발효되며, 모든 하위 에이전트 디스패치에 그대로 전달해야 한다.**

**계약 1 — 기획 텍스트는 요구의 원천, 실데이터가 사실의 원천.** 텍스트에 언급된 테이블·필드·조인 경로는 전부 MCP로 실측 검증한다. 존재하지 않는 오브젝트(예: 원안의 ZSSLOIMTB350, 300H-NETPR, EKPO-CANCELLED 같은 오기)는 실물로 교정해 싣고, 교정 사실을 "원안 X → 실물 Y" 형태로 기록한다. 검증 못 한 경로를 확정 문장으로 쓰는 것은 금지 — 미검증은 오픈 이슈다.

**계약 2 — 조회문은 초안이되 조건은 확정.** FD의 조회문(Open SQL 초안)에서 변수명·문법은 구현 재량이지만 **WHERE/ON의 조건 하나하나는 업무 결정의 기록**이다. 조건마다 "왜"가 산문으로 설명되어야 하고(예: RBSTAT '5' = 전기 완료만, STBLG 공란 = 역분개 제외), 산문과 조회문이 어긋나면 실패다. 필터·기간 기준·부호 처리·통화 환산 기준일은 반드시 확정 절차를 거친다.

**계약 3 — 모든 미확정은 채번하고, 질문은 (a)/(b) + 실데이터로 묻는다.** 기간 기준, 대체값 허용 여부, 메시지 유형(E/W), 제외 vs 보정 같은 결정은 개발 재량이 아니다. 확정 사항에는 **확정 일자와 확정 주체**를 남기고, 미확정은 오픈 이슈로 채번한다. 담당자에게 물을 때는 열린 질문이 아니라 (a)/(b) 선택지에 실데이터 근거(PO 번호, 화면 캡처 지시)를 붙인 문안을 사용자에게 초안으로 제공한다. 구현 의도를 먼저 말해 답을 유도하지 않는다.

**계약 4 — 합격 기준은 "이 문서만 보고 개발자가 구현·테스트에 착수할 수 있는가".** 테스트 Data 시트는 필수이며, 기대값은 상상값이 아니라 **실데이터를 단계별로 따라가 확인한 값**이어야 한다(케이스마다 전표·PO·배치 번호 명기). 산출 전 완전성 게이트(`workflow-steps.md` Step 4.5)를 통과시킨다 — 통과 전에는 산출물을 제시하지 않는다.
</Non_Negotiable_Contract>

<Response_Prefix>Every response triggered by this skill MUST begin with `[Model: <main-model> · Dispatched: <sub-summary>]` per [`../../common/model-routing-rule.md`](../../common/model-routing-rule.md) § Response Prefix Convention.</Response_Prefix>

<Phase_Banner>Multi-phase skill. Before each `Agent(...)` dispatch, emit `▶ phase=<id> (<label>) · agent=<name>` per [`../../common/model-routing-rule.md`](../../common/model-routing-rule.md) § Phase Banner Convention.</Phase_Banner>

<Use_When>
- 입력이 **구현 전 기획 텍스트**다 — 회의록(클로바노트 등), 업무 측 초안 엑셀/문서, "이런 기능이 필요하다"는 서술, 원안 쿼리 스케치
- 신규 FM/리포트의 **Functional Spec(Program Spec, 개발 요청서)** 를 프로젝트 양식으로 만들어야 할 때
- 원안 문서가 있으나 오브젝트 오기·미확정이 많아 실데이터 검증을 거친 정제본이 필요할 때
- **기획 텍스트가 아직 없을 때도 발동 가능** — 요구사항 작성 양식(`plan-guide.md`)을 먼저 제공하고, 채워진 양식을 입력으로 재진행한다 (가이드 모드, workflow Step 0)
</Use_When>

<Do_Not_Use_When>
- 대상 프로그램/FM이 **이미 구현되어 있음** → `/mzc-sap:function-to-spec`(FM) 또는 `/mzc-sap:program-to-spec`(리포트 등) — 소스가 진실인 As-Built 방향
- 요구 자체가 아직 형체가 없어 인터뷰부터 필요 → `/mzc-sap:deep-interview` 먼저, 그 결과를 이 스킬의 입력으로
- 코드 생성이 목적 → `/mzc-sap:create-program` (이 스킬의 산출물 FD가 그 입력이 된다)
</Do_Not_Use_When>

<Local_Input_Discovery>
**Step 0 이전에 자동 실행. 사용자가 경로를 설명하지 않아도 첨부물을 스스로 찾는다.**

| 감지 대상 | 처리 |
|---|---|
| `.txt` / `.md` — 회의록·노트(클로바노트 덤프 포함) | **기획 텍스트 원천**. 발화에서 요구·산식·조건·미확정을 추출 (Step 1) |
| `.xlsx` — 업무 측 초안/원안 요구 문서 | **원안**으로 확정 — 요구의 출처이자 검증 대상. 원안의 쿼리 스케치·테이블 언급은 전량 실측 검증 목록에 올린다 |
| `.xlsx` — 프로젝트 FD 템플릿 또는 기존 FD 산출물 | **서식 시그니처의 원천**. 없으면 스킬에 든 기본 템플릿(`assets/FD_Template_ProgramSpec.xlsx`) 사용 |
| `기획요구사항_*.md` — 이 스킬이 제공한 양식의 작성본 | **구조화된 기획 텍스트 원천**. `plan-guide.md`의 절↔추출 항목 매핑으로 해석 (6·7절의 답도 실측 재검사) |
| 이미지/스크린샷 | 화면·실데이터 증빙으로 취급 |
| `*_시안.html` — sapgui-mockup 화면 시안 | **화면 그림의 원천**. Quartz 테마로 캡처해 3·4장에 그림으로 넣는다 (`fd-funcspec.md` §7.1) |

감지 결과는 진행 전 1줄로 요약한다 — 예: `입력 감지: 회의록 1건 · 원안 xlsx 1건 · 템플릿=프로젝트 표준(FD_Template_ProgramSpec)`.

**감지 결과 기획 텍스트가 없거나 [필수] 항목(목적·배경 / 입력→출력)이 결여되어 있으면 가이드 모드** — [`plan-guide.md`](plan-guide.md)의 양식을 작업 폴더에 생성해 주고 멈춘다 (workflow Step 0-2). 문서 생성은 채워진 양식이 돌아온 뒤에 진행한다.
</Local_Input_Discovery>

<Session_Trust_Bootstrap>
**MANDATORY — runs as Step 0a before any MCP call or user interaction.**

Invoke `/mzc-sap:trust-session` with `parent_skill=mzc-sap:plan-to-spec`.
- `.mzc-sap/session-trust.log`에 24시간 내 기록이 있으면 조용히 건너뛴다.
- MCP 서버 접속 불가 시: **실데이터 검증 단계(Step 2)를 보류 목록으로 전환**하고 문서 골격까지만 진행한다. 검증 없이 "확정" 표기를 하지 않는다(계약 1).
</Session_Trust_Bootstrap>

<Data_Verification_Rules>
Step 2(실데이터 검증)에서 `GetSqlQuery`를 사용할 때의 필수 규칙 — 원조 세션에서 실제로 사고가 났던 지점들이다:

1. **판정값은 단건 조회로 재확인한다.** 다중행 조회는 빈 셀 생략으로 컬럼 값이 밀리는 오염이 있다(예: IDNLF 공란/채움 오판). 비축 판정·플래그류는 `WHERE 키 = 단건`으로 재확인 후에만 확정 표기.
2. **3중 조인·조건 7개 이상은 400** — 2중 조인 6조건 이하로 분해하거나 단일 테이블 + 후속 조회로 나눈다.
3. **KRW 등 0소수 통화의 원시값은 실금액의 1/100** — 기대값 계산 시 ×100. (CONVERT_TO_FOREIGN_CURRENCY는 자동 처리)
4. **집계 검산**: 부분합의 합 = 전체합 교차 검산을 통과한 값만 문서에 싣는다.
5. blocklist 테이블(EKPO·RSEG 등)은 `acknowledge_risk: true`, 읽기 전용 유지. 행 데이터는 기대값 산정 목적으로만 사용.
</Data_Verification_Rules>

<Socratic_Scope_Narrowing>
**Default opener — bundled `AskUserQuestion`** (기획 텍스트가 ARGUMENTS/첨부로 이미 공급된 경우 MANDATORY). ONE call, 최대 네 질문 — 텍스트·MCP로 얻을 수 없는 입력만 수집한다. 이미 감지·추출된 항목은 묻지 않는다.

| # | Header | Question | Options (Recommended first) |
|---|--------|----------|-----------------------------|
| 1 | 대상 유형 | 산출 대상 오브젝트 유형은? | 기획 텍스트에서 추론된 유형을 첫 옵션 "(Recommended)" · RFC Function · Report · 기타 |
| 2 | 오브젝트명 | 오브젝트명·개발번호가 정해져 있습니까? | 미정 — TBD로 작성 (Recommended) · 정해짐 — Other로 입력 |
| 3 | 템플릿 | 프로젝트 FD 템플릿(xlsx)이 있습니까? | 기본 템플릿 사용: 프로젝트의 .mzc-sap/templates/FD_Template_ProgramSpec*.xlsx, 없으면 스킬의 assets 에서 복사 (Recommended) · 다른 파일 — Other로 경로 |
| 4 | 검증 서버 | 실데이터 검증 대상 서버는? | 현재 활성 프로파일 (Recommended) · 다른 프로파일 — Other |

**업무 확정 질문은 opener가 아니라 Step 3에서** — 텍스트 분석·실측을 마친 뒤 (a)/(b) 형식으로 묶어서 묻는다(계약 3).
</Socratic_Scope_Narrowing>

<Workflow_Steps>
**MUST read `workflow-steps.md`** (in this skill folder) and execute Steps 0~5 in order whenever this skill runs.
</Workflow_Steps>

<Spec_Templates>
**MUST read [`fd-funcspec.md`](fd-funcspec.md) + use [`fd-skeleton.py`](fd-skeleton.py)** — 시트·장별 작성 사양 + openpyxl 빌더 스켈레톤.

**서식의 기준은 스켈레톤이다.** 색·서체·도우미 함수(SAP GUI Quartz 테마 계열)가 `fd-skeleton.py` 에 모두 들어 있으므로 복사해 내용만 채운다. 선택화면·결과 화면·팝업은 `/mzc-sap:sapgui-mockup` 시안에서 뽑은 그림으로 넣고 셀로 그리지 않는다 (`fd-funcspec.md` §5, §7).

**템플릿은 프로젝트의 `.mzc-sap/templates/` 에서 읽는다.** 그 폴더에 `FD_Template_ProgramSpec*.xlsx` 가 없으면 이 스킬 폴더의 [`assets/FD_Template_ProgramSpec.xlsx`](assets/FD_Template_ProgramSpec.xlsx)(서식만 든 기본 템플릿)를 복사해 둔다. 빌더는 자기 위치 기준 `../../templates/` 를 찾으므로 `TPL` 에 절대 경로를 적지 않는다. 프로젝트 서식이 따로 있으면 같은 폴더에 `FD_Template_ProgramSpec_<이름>.xlsx` 로 두며 기본 템플릿보다 먼저 쓰인다.

Requires local Python 3 + openpyxl. 화면 그림을 뽑을 때는 Pillow 와 Chrome(또는 Edge)도 필요하다. **문서 수정은 항상 빌더 스크립트를 고쳐 재생성** — Excel 직접 편집 금지(사용자 수동 편집분이 있으면 빌더에 역반영 후 재생성).
</Spec_Templates>

<Output_Format>
```
Functional Spec generated: ZMM_GET_XXXX (가칭 TBD)
Type: RFC Function · 입력: 회의록 1건 + 원안 xlsx 1건
검증: 테이블 n건 실측(오기 교정 m건) · 조회 경로 재현 k단계 · 기대값 실측 케이스 j건
확정: n건(일자·주체 명기) · 오픈 이슈: m건(질문 문안 제공됨)
완전성 게이트: 통과 — 조건 산문·조회문 일치 / 미검증 확정표기 0건 / 테스트 케이스 기대값 전건 실측 / 화면 표현(화면은 시안 그림, SE11 패널은 셀, fd-funcspec §7)
File: <출력 경로>\(SAP 모듈 XX)_TBD_Program Spec_..._V0.1.xlsx

Next options:
  • "오픈 이슈 #n 담당자 질문 문안으로 확정 진행"
  • "/mzc-sap:create-program 으로 구현 착수"
  • "확정 반영 후 V0.2 재생성"
```
</Output_Format>

<Related_Skills>
- `/mzc-sap:deep-interview` — 요구가 아직 무형일 때 선행
- `/mzc-sap:sapgui-mockup` — 화면 시안. 3·4장의 화면 그림은 이 시안에서 뽑는다
- `/mzc-sap:create-program` — 이 FD를 입력으로 구현 (forward)
- `/mzc-sap:function-to-spec` / `/mzc-sap:program-to-spec` — 구현 후 As-Built TD (reverse)
</Related_Skills>

Task: {{ARGUMENTS}}
