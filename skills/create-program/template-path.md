# 템플릿 경로: 검증된 뼈대에서 시작하는 개발

요청한 프로그램 유형에 검증된 템플릿이 있으면 이 문서의 절차로 만든다. 템플릿은 실제 S/4HANA 시스템에서 활성화, ATC, 단위 테스트, 실행까지 확인한 소스다. 구조를 새로 정하지 않고 템플릿의 구조를 그대로 가져와 이름과 업무 로직만 바꾼다.

아래 경로는 이 문서가 있는 폴더 기준이다(플러그인 설치 시 `${CLAUDE_PLUGIN_ROOT}/skills/create-program`).

## 대상

| 조건 | 내용 |
|---|---|
| 유형 | [`templates/README.md`](templates/README.md) 표에서 상태가 "검증 완료"인 유형. 지금은 ALV 조회 리포트 하나다 |
| 시스템 | S/4HANA 온프레미스 또는 프라이빗 클라우드. 클래식 화면(Dynpro)을 쓸 수 있어야 한다 |
| 릴리스 | 템플릿은 S/4HANA 2023 에서 검증했다. 테스트 인클루드가 쓰는 `cl_osql_test_environment` 는 ABAP 7.52 부터 있다 |

표에 없는 유형, ECC, S/4HANA Cloud Public 은 이 경로의 대상이 아니다. [`agent-pipeline.md`](agent-pipeline.md)의 기존 절차로 간다. 템플릿을 다른 유형에 억지로 맞추지 않는다.

## 기존 절차와 다른 점

- Phase 1A·1B 인터뷰, 스펙 승인 게이트, 실행 방식 선택, Phase 6 버킷 리뷰를 돌리지 않는다. 구조 결정은 템플릿에 들어 있으므로 아래 1번의 항목만 확인한다.
- 구조 규칙이 `../../common/oop-pattern.md`, `../../common/include-structure.md`, `../../common/text-element-rule.md`, `../../common/oop-sample/` 과 다른 곳은 템플릿을 따른다. 클래스는 세 개(조회, 화면, 흐름)이고 인클루드는 T01, SCR, CLS, O01, I01, TST 이며 텍스트는 `'literal'(id)` 꼴로 쓴다.
- `CLAUDE.md` 의 Critical Rules 는 그대로 지킨다. Z/Y 접두어, 이송 요청, 릴리스에 맞는 구문, 데이터 추출 정책이 여기에 든다.

## 절차

### 1. 확인할 것

요청에 이미 있는 것은 다시 묻지 않는다. 빠진 것만 한 번에 묻는다.

- 프로그램 이름, 패키지, 이송 요청(로컬이면 `$TMP`)
- 읽을 테이블과 조인 관계, 선택 조건, 출력할 열
- 권한 점검에 쓸 오브젝트와 필드
- 그리드 동작 가운데 필요한 것: 핫스폿으로 이동할 트랜잭션, 두 번 누르기 상세, 툴바 버튼
- 텍스트 언어(기본은 영어와 한국어 두 벌)

### 2. 템플릿 읽기

`templates/alv_report/README.md` 를 먼저 읽고 소스 일곱 개를 읽는다. README 의 "클래스 구성"과 "새 프로그램을 만들 때 바꿀 곳"이 작업 기준이다. FORM 으로 짠 기존 프로그램을 고치는 일이면 `templates/alv_report_form/` 을 본다.

### 3. 소스 만들기

템플릿 파일을 작업 폴더에 복사해 이름을 바꾸고 README 의 "바꿀 곳" 순서로 고친다.

- 전역 변수를 늘리지 않는다. 상태는 클래스 속성으로 둔다.
- PBO·PAI 모듈에는 로직을 넣지 않는다. 메서드 호출 한 줄로 둔다.
- 클래스 안에서 선택 화면 변수를 직접 쓰지 않는다. START-OF-SELECTION 에서 구조로 넘긴다.
- 조회 클래스는 메시지를 내지 않는다.
- 조회문을 바꾸면 테스트 인클루드의 자료와 기대값을 같이 바꾼다. 테스트 없이 올리지 않는다.

### 4. 시스템에 올리기

MCP 로 올릴 때는 묶어서 한 번에 활성화한다.

1. `CreateProgram` 으로 메인 프로그램을 만든다.
2. 인클루드마다 `CreateInclude` 를 부른다. `source_code` 에 소스를 넣고 `insert_into_main: false`, `activate_main_program: false`, `skip_program_tree_check: true` 를 준다.
3. `UpdateProgram` 으로 메인 소스를 넣는다(`activate: false`).
4. `ActivateObjects` 에 메인과 인클루드를 모두 넣어 한 번 부른다.

사용자가 직접 붙여 넣는 방식이면 소스 파일만 넘기고 붙여 넣을 순서를 적어 준다.

### 5. 화면, GUI 상태, 텍스트

화면 0100, GUI 상태 0100, GUI 제목 0100, 텍스트 풀은 소스 파일로 올라가지 않는다.

| 상황 | 방법 |
|---|---|
| MCP 접속에 RFC 백엔드가 있다 | `CreateScreen`, `CreateGuiStatus`, `CreateTextElement` |
| ADT 만 되고 대상이 로컬 패키지다 | `templates/alv_report/zmzcr_alv_gen.prog.abap` 의 대상 이름과 `write_textpools` 의 텍스트를 새 프로그램에 맞게 고쳐 올린 뒤 실행한다 |
| ADT 만 되고 이송 대상 패키지다 | 사용자에게 SE51, SE41, SE38 에서 만들 내용을 준다. 내용은 템플릿 README 의 "화면, GUI 상태, 텍스트 만들기" 2번이다 |

### 6. 검증

아래를 모두 하고 결과를 숫자로 보고한다. 도구의 성공 응답만으로 끝내지 않는다.

| 항목 | 방법 | 통과 기준 |
|---|---|---|
| 활성화 | `REPOSRC` 의 `R3STATE` 와 `DWINACTIV` 에 남은 행을 조회 | 모든 오브젝트가 `A` 만 있고 `DWINACTIV` 에 행이 없다 |
| ATC | `RunAtcCheck` 에 S/4HANA 준비도 변형을 지정(2023 릴리스는 `S4HANA_READINESS_2023`) | 지적 0건 |
| 단위 테스트 | `RunAtcCheck` 에 변형 `SWF_ABAP_UNIT` | 지적 0건. 실패한 테스트는 우선순위 1 로 나온다 |
| 실행 | `RuntimeRunProgramWithProfiling` 에 `aggregate: true`, `max_size_for_trace_file: 30720`, `max_time_for_tracing: 1800` | 응답 200. 트레이스에서 조회 횟수를 본다 |

알아 둘 것은 다음과 같다.

- 시스템의 기본 ATC 변형이 ABAP Cloud 용이면 화면을 쓰는 리포트는 언어 범위 지적이 수십 건 나온다. 클래식 리포트에는 해당하지 않으므로 준비도 변형으로 판단한다.
- `RunUnitTest` 도구는 전역 클래스만 받는다. 프로그램 안의 테스트 클래스는 ATC 변형으로 돌린다.
- 도구로 실행하면 GUI 가 없는 세션이다. 템플릿의 `cl_gui_alv_grid=>offline( )` 분기를 지우면 컨테이너 생성에서 덤프가 난다.
- 활성화가 메시지 없이 실패하고 `REPOSRC` 에 `I` 행이 있는데 `DWINACTIV` 에 행이 없으면 `templates/tools/zmzcr_worklist_fix.prog.abap` 을 로컬 패키지에 올려 실행한 뒤 다시 활성화한다. 이 프로그램은 실행한 사용자의 `$TMP` 오브젝트만 다룬다.
- `REPOSRC`, `DWINACTIV` 조회에도 `../../common/data-extraction-policy.md` 를 적용한다.

화면에서 눌러 보는 동작은 도구로 확인할 수 없다. 사용자에게 확인 목록을 준다. 그리드와 머리글 표시, 핫스폿 이동, 두 번 누르기 팝업, 툴바 버튼, 새로 고침, 뒤로 가기·종료·취소, 한국어 로그온의 텍스트가 목록에 든다.

### 7. 보고

만든 오브젝트 목록, 6번 표의 항목별 결과, 확인하지 못한 것을 적는다. 통과하지 못한 항목을 통과한 것처럼 쓰지 않는다.
