# Function Module → Spec — Workflow Steps

Referenced by `SKILL.md`. Follow these steps (Step 0 through Step 5) whenever the skill runs.

**Step 0 — Opener** (see `Socratic_Scope_Narrowing` in `SKILL.md`)
ONE bundled `AskUserQuestion`: **Language / 원본 문서(Program Spec·기존 TD·인터페이스 정의서) 유무 / 실측 결과 유무 / 확정·이슈 유무**. `<Local_Input_Discovery>`가 이미 찾은 항목은 묻지 않는다. Depth·Format·분석 범위·T장 포함 여부는 **묻지 않는다**(고정값 / 자동 판정). 대상 FM이 없거나 모호하면 Round 1 먼저.

**Step 0a — Trust bootstrap** — `/mzc-sap:trust-session`. MCP 서버 부재 시 조용히 건너뛰고 로컬 스냅샷 경로로 진행.

**Step 1 — Inventory** (auto, parallel MCP calls)
- `SearchObject` / `GetFunctionModule` — 대상 FM 확인 + **속성(RFC-Enabled 여부)** 획득
- `GetObjectInfo` — 함수 그룹, 패키지, 작성자, 생성/변경일, 트랜스포트
- `GetRevisions` — 개정 이력 초안 (실측만)

**Step 1.5 — CBO inventory lookup** (auto)
- `GetObjectInfo`의 `<PACKAGE>` 해석.
- `.mzc-sap/cbo/<MODULE>/<PACKAGE>/inventory.json` 확인.
  - **Exists** → 로드. Step 3에서 analyst가 Z 오브젝트를 언급할 때마다 인벤토리의 역할·업무 목적을 주석으로 붙인다.
  - **Missing** → 1줄 안내: "No CBO inventory at `.mzc-sap/cbo/<MODULE>/<PACKAGE>/`. Run `/mzc-sap:analyze-cbo-obj` first for richer annotations, or type `skip` to proceed."
- 로드분을 `.mzc-sap/specs/<FM>/cbo-context.md` 로 보존.

**Step 1.9 — Extended inventory (필수 — 전량 수집)**
As-Built TD는 source-to-document 1:1 충실도를 요구한다. `fm-asbuilt.md` §1 매핑대로 **전량** 수집한다:

- **`ReadFunctionModule` — 대상 FM 본문 + `*"` Local Interface 블록 전문.** C장의 유일한 정본. 호출부에서 역산 금지.
- **파라미터 타입 해석**: 각 파라미터 타입마다 `GetDataElement` → `GetDomain`. **도메인 고정값이 있으면 값 목록 전량 수집** (C장·Q장에 전개)
- **그룹 인클루드 전량**: `GetFunctionGroup` / `GetIncludesList` → 각 `GetInclude` (TOP 전역 상수·타입·DATA / F01 등 FORM / 로컬 클래스 정의). **대상 FM이 `PERFORM` 하는 FORM이 사는 인클루드는 하나도 빠뜨리지 않는다**
- **형제 FM 식별**: 같은 그룹의 다른 FM 목록 + 각 FM이 호출하는 FORM (L-2 형제 목록 + L장 '공유' 표시용). 형제 FM 내부는 문서화하지 않는다
- `GetTextElement` 전량 — **미사용 심볼 포함**(그룹 공유이므로 미사용이 정상 다수)
- **호출 외부 FM/클래스마다** `ReadFunctionModule` / `ReadClass` — **풀 시그니처(OPTIONAL/DEFAULT/EXCEPTIONS 포함) + 내부 처리 요약**(커밋 위치·사전검증 오류코드·권한 우회 플래그). 표준 FM도 예외 없이. **analyst가 툴 제약으로 실측하지 못했다고 보고하면 오케스트레이터가 직접 재실측**하고 나서 Step 3로 넘어간다
- **접근 테이블마다** `GetTable` 전 필드 + 도메인 고정값
- SELECT/INSERT/UPDATE/MODIFY/DELETE 전수 목록 (3_테이블 목록 시트용)
- `GetWhereUsed` — S장 호출자. 각 호출부 소스를 읽어 **넘기는 실제 값**까지 확보
- Step 0 opener의 사용자 제공 입력(원본 문서·인터페이스 정의서·실측 결과·확정/이슈)

**Step 2 — Classify + 인터페이스 판정** (auto)
- **함수 archetype**: 인터페이스 수신 RFC / 내부 유틸 FM / 래퍼 FM / BAPI류 / 업데이트 FM(Update Task) / 조회 FM
- **T장 포함 여부 판정** — `SKILL.md` `<Interface_Chapter_Trigger>` 표의 5개 신호를 기계적으로 검사. **판정 결과와 적중 신호를 1줄로 보고**한다 (예: `인터페이스 장: 포함 — 적중 3/5 (외부 시스템 구분 파라미터 · 외부 URL 조립 · 연계 로그 테이블)`). 이 결과가 빌더의 `HAS_INTERFACE` 값이 된다
- **필수 5장 사전 확인**: C·K·N·O·S를 채울 원천이 Step 1.9 수집분에 모두 있는지 점검. 없으면 Step 3 전에 보완 실측

**Step 3 — Delegate to sap-analyst** (+ sap-critic on 인터페이스 케이스)

Emit Phase Banner before each dispatch:

```
▶ phase=3.analyst · agent=sap-analyst · model=Opus 4.8
▶ phase=3.critic (T장 포함 시) · agent=sap-critic · model=Opus 4.8
```

- **sap-analyst** (Opus 4.8) 추출 항목: 파라미터 계약, 업무 목적·호출 맥락, 처리 분기 전수, 데이터 접근, 커밋 경계, 예외 발생 지점 전수, 반환 유형 결정 규칙, 호출자 사용 패턴.

  **전수 추출 계약 — 디스패치 프롬프트에 그대로 포함할 것** (`SKILL.md` § Non_Negotiable_Contract 계약 1·3의 실행 조항). 이 단계에서 압축이 일어나면 이후 렌더링에서 복구할 수 없다:
  - "**요약하지 말고 전수 열거하라.** 유한 목록(인터페이스 블록의 전 파라미터·전 예외, FORM 전체, 각 FORM의 처리 순서, 구조 필드, 텍스트 심볼, 메시지, 호출 FM 파라미터, 호출자, SELECT/DML 문)은 하나도 빠뜨리지 말고 전부 반환한다."
  - "**파라미터는 `*\"` Local Interface 선언 블록에서 읽어라.** 호출부가 넘기는 것만 보고 답하면 오답이다. OPTIONAL / DEFAULT / VALUE·REFERENCE / 본문 미사용 파라미터까지 전부."
  - "**모든 조기 `RETURN`·`RAISE`·`sy-subrc` 검사·`TRY/CATCH`를 지점별로 채번해 반환하라.** 특히 **예외를 삼키는 지점**(CATCH 후 CONTINUE·무시)은 별도로 표시한다."
  - "**`COMMIT WORK`/`ROLLBACK`/`IN UPDATE TASK`의 위치와 조건**, 커밋 억제 플래그의 의미를 명시하라."
  - "**구현되었으나 도달 불가능한 분기**(상단 검증에 막힌 모드 등)를 찾아 별도로 보고하라 — 이것은 누락 대상이 아니라 필수 보고 대상이다."
  - "**'주요 ~', '~ 등', '이하 유사', '(생략)', '나머지는 동일' 금지.** 항목이 많으면 줄이지 말고 그대로 길게 반환하라 — 길이 제한보다 완전성이 우선이다."
  - "**소스가 유일한 근거다.** 정의서/기존 TD와 다르면 소스를 싣고 차이를 별도 목록으로 보고한다(추측·보정 금지)."
  - 반환 시 **자체 카운트** 제출: `파라미터 n / 예외 n / FORM n / 텍스트심볼 n / 호출 FM n / 테이블 n / 호출자 n` — Step 4.5 게이트의 기준값.
  - 출력이 한 번에 안 들어가면 **줄이지 말고 분할 반환**(파트 1/2/3…). 오케스트레이터가 이어붙인다.
- **sap-critic** (Opus 4.8, T장 포함 케이스에서만): C장 파라미터 계약과 O장 예외 매트릭스의 모든 항목이 소스의 구체적 위치를 근거로 하는지 검증. 내부 전용 FM은 생략.

**Step 4 — Render**

1. **MUST read [`fm-asbuilt.md`](fm-asbuilt.md)** — 장별(A-0~T) 작성 사양·서식 규칙·운영 수칙의 전부.
2. Copy [`fm-skeleton.py`](fm-skeleton.py) → `.mzc-sap/specs/_td/build_fmtd_{FM}.py`, `FM` / `SRC` / `DST` / `HAS_INTERFACE` / `PARAMS_CHECK` / `FORMS_CHECK` / `SYMS_CHECK` / `KEYOBJ_CHECK` 를 채우고 every `[TODO]` 를 Step 1.9 추출값으로 채운다 (모든 표는 소스 추출값 — 추측 금지).
3. **템플릿이 있으면 서식 시그니처를 먼저 추출**(`fm-asbuilt.md` §1.5) 해 빌더 상수를 덮어쓴다.
4. Run `python build_fmtd_{FM}.py` → built-in `verify()` must pass:
   장 순서 A-0~T 정확 / B열 wrap 0 / PARAMS·FORMS·SYMS·KEYOBJ_CHECK 전수 존재 / **필수 5장(C·K·N·O·S) 실질 내용 존재** / 금지 표현 0 / `[TODO]` 잔존 0.
5. Review loop = **edit the builder script and regenerate** — never hand-edit the generated xlsx (재현성).
6. Requires Python 3 + openpyxl (`pip install openpyxl` if missing; if unavailable, tell the user and offer Markdown fallback).

**Step 4.5 — 완전성 게이트 (필수 · 통과 전 사용자에게 산출물을 제시하지 않는다)**

계약 1(무축약)은 선언만으로는 지켜지지 않는다. **기계적 카운트 대조로 강제**한다. 렌더링 직후, 사용자에게 보여주기 전에 오케스트레이터가 직접 실행한다:

1. **원천 카운트 산출** — 소스(정본)에서 직접 센다:
   `인터페이스 파라미터 수(구분별)` · `EXCEPTIONS 수` · `FORM 정의 수` · `텍스트 심볼 수` · `MESSAGE/반환 설정 지점 수` · `호출 외부 FM/클래스 수` · `접근 테이블 수` · `SELECT/DML 문 수` · `조기 RETURN 지점 수` · `호출자 수`
2. **문서 카운트 산출** — 생성된 산출물에서 같은 항목을 센다.
3. **대조** — 항목별로 `원천 n / 문서 n` 비교.
   - **일치** → 통과.
   - **문서 < 원천** → **불합격**. 누락분을 식별해 해당 장에 채워 넣고 재생성한 뒤 **다시 1번부터** 검사한다. "누락이 있지만 제출"은 허용되지 않는다.
   - 의도적 축약(표준 INCLUDE 상속)은 해당 표에 원천이 명시돼 있을 때만 차감 없이 통과.
4. **필수 5장 검사** — C·K·N·O·S 각 장이 실질 내용을 갖는지(`verify()`가 자동 검사). '해당 없음'이면 불합격.
5. **T장 대조** (포함 케이스) — 인터페이스 매핑 표의 Target 필드 ↔ C장 파라미터를 **1:1 기계 대조**. 불일치 전건이 오픈 이슈로 채번되었는지 확인.
6. **금지 표현 스캔** — 산출물 전문에서 `주요 `, ` 등`, `이하 유사`, `(생략)`, `나머지는 동일`, `미제공`, `not provided` 검색. 적중 시 실제 내용으로 대체 후 재검사 (전수 목록 **위의 요약 문장**에 쓰인 경우는 예외).
7. **게이트 결과 1줄 보고** — 예: `완전성 게이트 통과 — 파라미터 10/10 · 예외 0/0 · FORM 3/3 · 심볼 17/17 · 호출FM 4/4 · 테이블 2/2 · 조기RETURN 8/8 · 호출자 2/2 · T장 대조 5/5 일치 · 금지표현 0건`.

> 카운트 불일치를 사용자가 발견해서 "누락 없나요?"라고 묻게 되면 이미 실패다.

**Step 5 — Review loop**
- **Step 4.5 게이트 통과 후에만 진입한다.** 게이트 결과 1줄을 먼저 제시한다.
- 목차 + C장(파라미터 계약) 요약을 인라인으로 보여준다 — 함수 TD에서 사용자가 가장 먼저 확인하는 장이다.
- Ask: "OK to finalize, or trim/expand a section?"
  - 사용자가 **축소**를 요청하면 따른다(사용자 재량). 하지만 **묻지 않은 축소는 금지** — 기본값은 항상 전수다.
- On confirm → write file → print absolute path.
