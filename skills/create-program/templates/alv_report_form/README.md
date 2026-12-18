# ALV 조회 리포트 템플릿, FORM 판 (ZMZCR_ALV)

> 2026-12-18 부터 기본 템플릿은 로컬 클래스로 짠 `../alv_report`(ZMZCR_ALV_OO)다. 이 폴더는 FORM 으로 짠 기존 프로그램을 읽거나 고칠 때 보는 참고용으로 남겼다. 화면·GUI 상태·텍스트 생성 프로그램 `zmzcr_alv_gen.prog.abap` 은 `../alv_report` 로 옮겼다.

선택 화면에서 조건을 받아 자료를 읽고 `cl_gui_alv_grid` 로 보여 주는 조회 리포트의 뼈대다. 프로젝트 ALV 리포트 287개의 구조를 분석해 공통 골격을 그대로 두고 구문과 처리 방식은 S/4HANA 기준으로 정리했다. 예제 자료는 표준 테이블만 쓴다(자재 플랜트 데이터 MARC, MARA, T001W, MAKT, 팝업은 MARM).

FORM 구조를 유지해야 하는 프로그램을 만들 때는 이 폴더의 소스를 복사해 이름과 조회 부분만 바꾼다.

## 파일과 SAP 오브젝트

| 파일 | SAP 오브젝트 | 내용 |
|---|---|---|
| `zmzcr_alv.prog.abap` | 프로그램 ZMZCR_ALV | 인클루드 선언, START-OF-SELECTION |
| `zmzcr_alvt01.prog.abap` | 인클루드 ZMZCR_ALVT01 | 상수, 타입, 전역 데이터 |
| `zmzcr_alvscr.prog.abap` | 인클루드 ZMZCR_ALVSCR | 선택 화면 |
| `zmzcr_alvcls.prog.abap` | 인클루드 ZMZCR_ALVCLS | ALV 이벤트 클래스 |
| `zmzcr_alvo01.prog.abap` | 인클루드 ZMZCR_ALVO01 | 화면 0100 PBO 모듈 |
| `zmzcr_alvi01.prog.abap` | 인클루드 ZMZCR_ALVI01 | 화면 0100 PAI 모듈 |
| `zmzcr_alvf01.prog.abap` | 인클루드 ZMZCR_ALVF01 | 서브루틴 전부 |
| `zmzcr_alv.prog.screen_0100.abap` | 화면 0100 흐름 로직 | 참고용. 화면은 생성 프로그램이 만든다 |
| `../alv_report/zmzcr_alv_gen.prog.abap` | 프로그램 ZMZCR_ALV_GEN | 화면 0100, GUI 상태 0100, GUI 제목 0100, 텍스트 풀 생성 |

## 실행 흐름

```
START-OF-SELECTION
  get_data            조회 (조인 한 번) → remove_unauthorized 권한 없는 플랜트 제외
  display_data        자료가 있으면 CALL SCREEN 0100
화면 0100
  PBO  status_0100       GUI 상태, 제목
       display_alv_0100  처음이면 컨테이너·그리드 생성, 다시 조회했으면 갱신
  PAI  exit_0100         BACK, EXIT, CANC (기능 유형 E)
       user_command_0100 REFRESH → get_data
그리드 이벤트 (lcl_event_receiver → FORM)
  hotspot_click  자재 번호 → MM03
  double_click   단위 환산 팝업
  toolbar        '단위 환산' 버튼 추가
  user_command   버튼 처리
```

화면 0100 에는 OK 코드 필드(`GV_OKCODE`) 하나만 있다. 도킹 컨테이너를 쓰므로 화면에 컨테이너 영역을 그리지 않는다.

## 프로젝트 소스에서 그대로 둔 것과 바꾼 것

그대로 둔 것은 팀이 익숙한 골격이다. 인클루드 6개(T01, SCR, CLS, O01, I01, F01), FORM 중심 처리, 화면 0100 과 GUI 상태 0100, 도킹 컨테이너와 스플리터, `cl_dd_document` 머리글(287개 중 218개가 사용), 이벤트 클래스가 FORM 으로 넘기는 방식이 여기에 든다.

| 프로젝트 소스에서 보이는 방식 | 템플릿 |
|---|---|
| `TABLES` 문, 헤더 라인이 있는 내부 테이블 | 선택 화면 참조용 구조(`gs_sel`)와 타입이 있는 내부 테이블 |
| 필드 카탈로그를 손으로 채우거나 매크로로 작성 | 출력 타입에서 SALV 로 기본값을 만들고 달라지는 열만 수정 |
| `SELECT *`, `SELECT ... ENDSELECT` | 필드 명시, 조인 한 번, `ORDER BY`, 조건은 `WHERE` 로 |
| `CALL TRANSACTION` 에 권한 점검 없음 (116건, 점검 포함은 7건) | `CALL TRANSACTION ... WITH AUTHORITY-CHECK` |
| 다시 조회했을 때의 갱신 분기가 드묾 (25개) | PBO 에서 처음이면 생성, `gv_refresh` 면 `refresh_table_display` |
| GUI 없는 실행을 고려하지 않음 (오프라인 점검은 1개) | `cl_gui_alv_grid=>offline( )` 로 갈라 목록으로 출력 |

템플릿에서 따로 정한 것도 있다.

- 기능 코드, 화면 번호, 트랜잭션 코드는 상수로 둔다.
- 조회한 자료는 플랜트별로 권한을 점검해 권한 없는 것을 뺀다.
- 선택한 줄 번호는 `es_row_no-row_id` 를 쓴다. `LVC_S_ROW-INDEX` 는 NUMC 라서 정수 파라미터에 바로 넘기면 구문 오류가 난다.

## 텍스트 규칙

- 소스에는 `'No data found.'(m01)` 처럼 영어 리터럴과 텍스트 심볼 번호를 함께 쓴다. 텍스트 풀이 없어도 영어로 동작한다.
- 텍스트 풀은 영어(E)와 한국어(3) 두 벌을 만든다. 영어 풀의 문장은 소스의 리터럴과 같아야 한다.
- 프로그램의 원어는 만들 때의 로그온 언어를 따른다. MCP 로 만들면 EN 이라 원어가 E 가 된다.
- 선택 텍스트는 딕셔너리 참조(`'D       .'`)를 기본으로 한다. 체크박스처럼 참조할 필드가 없는 것만 직접 쓴다.
- 주석은 한국어로 쓴다.

텍스트 심볼 번호: `b` 버튼, `f` 열 제목, `h` 머리글, `m` 메시지, `s` 선택 화면 블록, `t` 화면 제목.

## 화면, GUI 상태, 텍스트 만들기

화면과 GUI 상태는 소스 파일로 올릴 수 없다. 두 가지 방법이 있다.

1. `ZMZCR_ALV_GEN` 을 실행한다. 대상 프로그램 이름(`P_PROG`, 기본값이 `ZMZCR_ALV_OO` 이므로 `ZMZCR_ALV` 로 바꿔 넣는다)을 받아 화면 0100, GUI 상태 0100, GUI 제목 0100, 텍스트 풀(E, 3)을 만들고 활성화한다. 대상이 로컬 패키지(`$TMP`)일 때만 동작하고 다시 실행하면 같은 내용으로 덮어쓴다. 이송 대상 패키지에서 쓰려면 `check_target` 의 패키지 점검과 이송 요청 처리를 바꿔야 한다.
2. SE51, SE41, SE38 에서 직접 만든다. 화면 0100 은 일반 화면, OK 코드 필드 `GV_OKCODE`, 흐름 로직은 `zmzcr_alv.prog.screen_0100.abap`. GUI 상태 0100 은 BACK(F3), EXIT(Shift+F3), CANC(F12)를 기능 유형 E 로, REFRESH(F5)를 애플리케이션 툴바에 둔다. GUI 제목 0100 은 `&1`.

MCP 의 화면·GUI 상태·텍스트 요소 도구는 RFC 백엔드가 설정된 접속에서만 동작한다. ADT 만 되는 접속이면 1번을 쓴다.

## 새 프로그램을 만들 때 바꿀 곳

1. 이름: `ZMZCR_ALV` 를 새 프로그램 이름으로 바꾼다(인클루드 이름 포함). 머리말의 Module, Title, Author, Create Date 를 채운다.
2. `T01`: 출력 구조 `gty_s_disp`, 선택 화면 참조 구조 `gs_sel`, 기능 코드와 트랜잭션 상수.
3. `SCR`: 선택 조건.
4. `F01` 의 `get_data`: 조회문. `remove_unauthorized`: 권한 오브젝트와 필드.
5. `F01` 의 `build_fieldcat`: 키, 핫스폿, 수량·금액의 단위 필드 지정.
6. `F01` 의 `hotspot_click`, `double_click`, `add_toolbar_buttons`, `grid_user_command`: 필요 없는 것은 지우고 이벤트 등록(`set_event_handlers`)과 클래스(`CLS`)에서도 함께 뺀다.
7. 텍스트: 소스의 리터럴을 바꾸면 `ZMZCR_ALV_GEN` 의 `write_textpools` 도 같이 바꾼다.

## 검증 결과 (S/4HANA 2023, 2026-12-18)

| 항목 | 결과 |
|---|---|
| 활성화 | 프로그램과 인클루드 8개 모두 활성 버전만 있음 (REPOSRC, DWINACTIV 대조) |
| 화면·GUI 상태·텍스트 | D020S 에 화면 0100, RSMPTEXTS 에 GUI 상태·기능·제목 11건, REPOTEXT 에 E 와 3 |
| ATC `S4HANA_READINESS_2023` | 지적 0건 |
| ATC 시스템 기본 변형(`ZABAP_CLOUD_DEVELOPMENT`) | ABAP Cloud 언어 범위 지적만 남음. 화면과 FORM 을 쓰는 클래식 리포트에는 해당하지 않는다 |
| 실행 (GUI 없는 ADT 실행) | 정상 종료. MARC 조회 1회, 화면 0100 PBO 와 목록 출력 경로 통과 |
| SAP GUI 화면 동작 | 확인하지 않음. 그리드 표시, 핫스폿, 두 번 누르기 팝업, 툴바 버튼, F5 새로 고침, 뒤로 가기는 SE38 에서 F8 로 직접 봐야 한다 |
| 백그라운드 작업(SM36) | 확인하지 않음. GUI 없는 경로는 ADT 실행으로만 확인했다 |
| 열 너비 | 레이아웃 값을 `cwidth_opt = 'X'` 에서 `'A'` 로 바꿨다. 바꾼 뒤 활성화, ATC, GUI 없는 실행은 다시 통과했다. 화면은 보지 못했다 |

## 만들면서 확인한 것

- 표준 함수의 `TABLES` 파라미터에 넘기는 내부 테이블은 `WITH DEFAULT KEY` 로 선언한다. `WITH EMPTY KEY` 로 두면 `RPY_DYNPRO_INSERT` 안쪽 호출에서 타입 불일치 덤프(`CALL_FUNCTION_CONFLICT_TAB_TYP`)가 난다.
- 조인에 버퍼 테이블(T001W)이 들어가면 ATC 가 지적한다. 건수가 많은 테이블과 묶어 한 번에 읽는 편이 나은 경우라서 `"#EC CI_BUFFJOIN` 으로 표시했다. 건수가 적으면 버퍼에서 따로 읽는 쪽이 낫다.
- `SET PARAMETER` 에 자재 번호를 넘기면 S/4HANA 준비도 점검이 필드 길이 확장을 지적한다. 넘기는 필드가 40자리 그대로면 `"#EC CI_FLDEXT_OK[2215424]` 로 표시한다.
- ATC 는 변형을 지정해서 돌린다. 이 시스템의 기본 변형은 ABAP Cloud 용이라 클래식 리포트를 판단하는 기준으로 맞지 않다.
- 레이아웃의 `cwidth_opt = 'X'` 는 처음 한 번만 열 너비를 내용에 맞춘다(맞춘 뒤 그리드가 값을 `1` 로 바꾼다). 새로 고쳐서 더 긴 값이 들어와도 너비는 그대로다. `'A'` 는 `refresh_table_display` 를 부를 때마다 다시 맞춘다. 이 템플릿은 `'A'` 를 쓴다. 열 제목은 그리드가 열 너비에 맞는 필드 레이블을 고르게 그대로 두었다.
- MCP 의 활성화 응답은 그대로 믿지 않는다. 이미 활성 버전이 있는 인클루드를 고친 뒤 일괄 활성화가 성공이라고 답했는데 비활성 버전이 남은 일이 있었다. REPOSRC 에 `R3STATE = 'I'` 행이 남았는지 본다. 남았으면 같은 소스를 다시 저장한 뒤 고친 인클루드만 골라 활성화한다. 다시 저장해도 DWINACTIV 에 행이 생기지 않으면 `../tools/zmzcr_worklist_fix.prog.abap`(ZMZCR_WORKLIST_FIX)을 실행한 뒤 활성화한다.
