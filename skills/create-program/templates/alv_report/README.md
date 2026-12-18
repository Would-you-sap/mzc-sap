# ALV 조회 리포트 템플릿 (ZMZCR_ALV_OO)

선택 화면에서 조건을 받아 자료를 읽고 `cl_gui_alv_grid` 로 보여 주는 조회 리포트의 뼈대다. 처리 로직은 로컬 클래스 세 개(조회, 화면, 흐름)에 나눠 담았고 조회 클래스에는 단위 테스트가 붙어 있다. 예제 자료는 표준 테이블만 쓴다(자재 플랜트 데이터 MARC, MARA, T001W, MAKT, 팝업은 MARM).

새 조회 리포트는 이 폴더의 소스를 복사해 이름과 조회 부분을 바꿔 만든다. 같은 기능을 FORM 으로 짠 판은 `../alv_report_form` 에 있다. 기존 프로그램을 읽거나 고칠 때 참고하는 용도다.

## 파일과 SAP 오브젝트

| 파일 | SAP 오브젝트 | 내용 |
|---|---|---|
| `zmzcr_alv_oo.prog.abap` | 프로그램 ZMZCR_ALV_OO | 인클루드 선언, START-OF-SELECTION |
| `zmzcr_alv_oot01.prog.abap` | 인클루드 ZMZCR_ALV_OOT01 | 상수, 타입, 전역 데이터 세 개 |
| `zmzcr_alv_ooscr.prog.abap` | 인클루드 ZMZCR_ALV_OOSCR | 선택 화면 |
| `zmzcr_alv_oocls.prog.abap` | 인클루드 ZMZCR_ALV_OOCLS | 로컬 클래스 `lcl_data`, `lcl_view`, `lcl_app` |
| `zmzcr_alv_ooo01.prog.abap` | 인클루드 ZMZCR_ALV_OOO01 | 화면 0100 PBO 모듈 (메서드 호출 한 줄) |
| `zmzcr_alv_ooi01.prog.abap` | 인클루드 ZMZCR_ALV_OOI01 | 화면 0100 PAI 모듈 (메서드 호출 한 줄) |
| `zmzcr_alv_ootst.prog.abap` | 인클루드 ZMZCR_ALV_OOTST | 단위 테스트 |
| `zmzcr_alv_oo.prog.screen_0100.abap` | 화면 0100 흐름 로직 | 참고용. 화면은 생성 프로그램이 만든다 |
| `zmzcr_alv_gen.prog.abap` | 프로그램 ZMZCR_ALV_GEN | 화면 0100, GUI 상태 0100, GUI 제목 0100, 텍스트 풀 생성 |

## 클래스 구성

| 클래스 | 맡은 일 | 손대지 않는 것 |
|---|---|---|
| `lcl_data` | 선택 조건으로 조회, 권한 없는 플랜트 제외, 단위 환산 조회 | 화면, 메시지, 선택 화면 변수 |
| `lcl_view` | 화면 0100 의 컨테이너·그리드·머리글, GUI 상태와 제목, 그리드 이벤트, MM03 이동, 단위 환산 팝업 | 조회문. 팝업 자료도 `lcl_data` 에 요청한다 |
| `lcl_app` | 조회하고 화면을 부르는 순서, PBO·PAI 수신, 조회 결과 메시지 | 그리드, 조회문 |

클래스 사이의 경계는 이렇게 정했다.

- 전역 변수는 화면이 요구하는 세 개만 둔다. SELECT-OPTIONS 가 참조하는 구조 `gs_sel`, 화면 0100 의 OK 코드 필드 `gv_okcode`, 애플리케이션 객체 `go_app` 이다. 출력 테이블과 그리드 참조는 `lcl_view` 의 속성이다.
- 선택 화면의 값은 START-OF-SELECTION 에서 한 번 읽어 구조(`gty_s_selection`)로 넘긴다. 클래스 안에서는 `s_werks` 같은 선택 화면 변수를 쓰지 않는다. 그래서 테스트가 선택 화면 없이 조건을 만들어 넣을 수 있다.
- PBO·PAI 모듈은 `go_app` 의 메서드를 부르는 한 줄이다. OK 코드는 `CHANGING` 으로 넘기고 메서드가 복사한 뒤 비운다.
- `lcl_data` 는 메시지를 내지 않는다. 권한 때문에 뺀 플랜트가 있었는지는 `ev_plants_excluded` 로 돌려주고 메시지는 `lcl_app` 이 낸다.
- 권한 점검(`AUTHORITY-CHECK`)은 protected 메서드 `is_authorized` 로 떼어 두었다. 테스트가 하위 클래스에서 재정의해 결과를 정한다. 이 때문에 `lcl_data` 만 `FINAL` 을 붙이지 않았다.

## 실행 흐름

```
START-OF-SELECTION
  go_app = NEW lcl_app( 선택 화면 값 )     lcl_data, lcl_view 생성
  go_app->run( )
    load( )             lcl_data->read( ) → lcl_view->set_data( ) → 결과 메시지
    CALL SCREEN 0100    자료가 있을 때만
화면 0100
  PBO  status_0100        → go_app->pbo_status( )        GUI 상태, 제목
       display_alv_0100   → go_app->pbo_display( )       처음이면 컨테이너·그리드 생성,
                                                         자료가 바뀌었으면 갱신
  PAI  exit_0100          → go_app->pai_exit( )          BACK, EXIT, CANC (기능 유형 E)
       user_command_0100  → go_app->pai_user_command( )  REFRESH → load( )
그리드 이벤트 (lcl_view 의 private 메서드)
  on_hotspot_click   자재 번호 → MM03
  on_double_click    단위 환산 팝업
  on_toolbar         '단위 환산' 버튼 추가
  on_user_command    버튼 처리
```

화면 0100 에는 OK 코드 필드(`GV_OKCODE`) 하나만 있다. 도킹 컨테이너를 쓰므로 화면에 컨테이너 영역을 그리지 않는다.

## FORM 판과 다른 점

| 항목 | FORM 판 (ZMZCR_ALV) | 클래스 판 (ZMZCR_ALV_OO) |
|---|---|---|
| 전역 변수 | 11개. 출력 테이블, 갱신 플래그, 컨테이너·그리드 참조 7개가 전역 | 3개 |
| 처리 단위 | 서브루틴 18개가 전역 변수를 직접 읽고 쓴다 | 메서드가 생성자와 파라미터로 값을 받는다 |
| 그리드 이벤트 | 이벤트 클래스가 받아 FORM 으로 넘긴다 | 화면 클래스의 private 메서드가 바로 처리한다 |
| 테스트 | 없음 | 조회 클래스 시험 6개 |
| 인클루드 | T01, SCR, CLS, O01, I01, F01 | T01, SCR, CLS, O01, I01, TST |

화면 0100, GUI 상태, 텍스트는 두 판이 같아 생성 프로그램을 함께 쓴다. 화면에서의 동작도 같게 만들었다.

## 단위 테스트

`ZMZCR_ALV_OOTST` 의 `ltcl_data` 가 `lcl_data` 를 시험한다. `cl_osql_test_environment` 로 MARC, MARA, T001W, MAKT, MARM 을 테스트용 대역으로 바꿔 끼우므로 시스템에 있는 실제 자료와 무관하게 같은 결과가 나온다. 권한 점검은 `lcl_data` 를 상속한 `ltd_data` 가 `is_authorized` 를 재정의해 테스트가 지정한 플랜트만 거부한다.

| 테스트 메서드 | 확인하는 것 |
|---|---|
| `reads_joined_fields_sorted` | 네 테이블의 필드가 한 줄에 모이고 플랜트, 자재 순으로 정렬된다 |
| `keeps_material_without_text` | 로그온 언어의 자재 내역이 없어도 줄은 남는다 |
| `excludes_deleted_on_request` | 체크박스를 켜면 삭제 표시가 있는 자재가 빠진다 |
| `applies_selection` | 플랜트와 자재 유형 조건이 적용된다 |
| `drops_unauthorized_plants` | 권한 없는 플랜트의 줄이 빠지고 제외 플래그가 선다 |
| `reads_units_of_one_material` | 단위 환산이 한 자재 것만 단위 순으로 나온다 |

실행하는 방법은 두 가지다.

- SE38 이나 ADT 에서 프로그램을 열고 Ctrl+Shift+F10 을 누른다.
- MCP 에서는 `RunAtcCheck` 에 변형 `SWF_ABAP_UNIT` 을 준다. 실패한 테스트는 우선순위 1 지적으로 나온다. `RunUnitTest` 도구는 전역 클래스만 받아서 프로그램 안의 테스트 클래스에는 쓸 수 없다.

`lcl_view` 와 `lcl_app` 에는 테스트를 두지 않았다. GUI 컨트롤과 화면 호출이 대부분이라 SAP GUI 에서 직접 본다.

## 텍스트 규칙

- 소스에는 `'No data found.'(m01)` 처럼 영어 리터럴과 텍스트 심볼 번호를 함께 쓴다. 텍스트 풀이 없어도 영어로 동작한다.
- 텍스트 풀은 영어(E)와 한국어(3) 두 벌을 만든다. 영어 풀의 문장은 소스의 리터럴과 같아야 한다.
- 프로그램의 원어는 만들 때의 로그온 언어를 따른다. MCP 로 만들면 EN 이라 원어가 E 가 된다.
- 선택 텍스트는 딕셔너리 참조(`'D       .'`)를 기본으로 한다. 체크박스처럼 참조할 필드가 없는 것만 직접 쓴다.
- 주석은 한국어로 쓴다.

텍스트 심볼 번호: `b` 버튼, `f` 열 제목, `h` 머리글, `m` 메시지, `s` 선택 화면 블록, `t` 화면 제목.

## 화면, GUI 상태, 텍스트 만들기

화면과 GUI 상태는 소스 파일로 올릴 수 없다. 두 가지 방법이 있다.

1. `ZMZCR_ALV_GEN` 을 실행한다. 대상 프로그램 이름(`P_PROG`, 기본값 `ZMZCR_ALV_OO`)을 받아 화면 0100, GUI 상태 0100, GUI 제목 0100, 텍스트 풀(E, 3)을 만들고 활성화한다. 대상이 로컬 패키지(`$TMP`)일 때만 동작하고 다시 실행하면 같은 내용으로 덮어쓴다. 이송 대상 패키지에서 쓰려면 `check_target` 의 패키지 점검과 이송 요청 처리를 바꿔야 한다.
2. SE51, SE41, SE38 에서 직접 만든다. 화면 0100 은 일반 화면, OK 코드 필드 `GV_OKCODE`, 흐름 로직은 `zmzcr_alv_oo.prog.screen_0100.abap`. GUI 상태 0100 은 BACK(F3), EXIT(Shift+F3), CANC(F12)를 기능 유형 E 로, REFRESH(F5)를 애플리케이션 툴바에 둔다. GUI 제목 0100 은 `&1`.

MCP 의 화면·GUI 상태·텍스트 요소 도구는 RFC 백엔드가 설정된 접속에서만 동작한다. ADT 만 되는 접속이면 1번을 쓴다.

## 새 프로그램을 만들 때 바꿀 곳

1. 이름: `ZMZCR_ALV_OO` 를 새 프로그램 이름으로 바꾼다(인클루드 이름 포함). 머리말의 Module, Title, Author, Create Date 를 채운다.
2. `T01`: 출력 구조 `gty_s_disp`, 조회 조건 구조 `gty_s_selection`, 선택 화면 참조 구조 `gs_sel`, 기능 코드와 트랜잭션 상수.
3. `SCR`: 선택 조건. 조건을 바꾸면 메인 프로그램의 START-OF-SELECTION 에서 넘기는 값도 맞춘다.
4. `CLS` 의 `lcl_data`: `read` 의 조회문, `is_authorized` 의 권한 오브젝트와 필드. 상세 팝업이 없으면 `read_units` 를 지운다.
5. `CLS` 의 `lcl_view`: `build_fieldcat` 의 키, 핫스폿, 수량·금액의 단위 필드 지정. `on_hotspot_click`, `on_double_click`, `on_toolbar`, `on_user_command` 가운데 필요 없는 것은 정의와 구현을 지우고 `set_event_handlers` 에서도 함께 뺀다.
6. `TST`: 조회문을 바꾸면 테스트 자료와 기대값도 바꾼다. 조회문이 읽는 테이블은 `class_setup` 의 대역 목록에 모두 있어야 한다. 빠진 테이블은 실제 자료를 읽는다.
7. 텍스트: 소스의 리터럴을 바꾸면 `ZMZCR_ALV_GEN` 의 `write_textpools` 도 같이 바꾼다.

## 검증 결과 (S/4HANA 2023, 2026-12-18)

| 항목 | 결과 |
|---|---|
| 활성화 | 프로그램과 인클루드 7개 모두 활성 버전만 있음 (REPOSRC, DWINACTIV 대조). 저장된 소스의 글자 수가 이 폴더의 파일과 같음 |
| 화면·GUI 상태·텍스트 | D020S 에 화면 0100, RSMPTEXTS 에 GUI 상태·기능·제목 11건, REPOTEXT 에 E 와 3 |
| ATC `S4HANA_READINESS_2023` | 지적 0건 |
| 단위 테스트 (ATC `SWF_ABAP_UNIT`) | 지적 0건. 기대값 하나를 일부러 틀리게 넣었을 때 그 메서드만 우선순위 1 로 잡히는 것을 본 뒤 되돌렸다 |
| ATC 시스템 기본 변형(`ZABAP_CLOUD_DEVELOPMENT`) | 51건 모두 ABAP Cloud 언어 범위 지적. 화면과 선택 화면을 쓰는 클래식 리포트에는 해당하지 않는다 |
| 실행 (GUI 없는 ADT 실행) | 정상 종료. 프로파일러 기록에서 MARC 조인 조회 1회, 플랜트 11곳 권한 점검, 화면 0100 의 PBO 모듈 두 개, 그리드의 목록 출력 경로를 확인 |
| SAP GUI 화면 표시 | SE38 실행 화면으로 확인(영어 로그온). 선택 화면의 블록 제목·라벨·체크박스 기본값, 화면 제목, Refresh 버튼, 머리글의 건수, 그리드 13열과 키 색·자재 번호 핫스폿 표시, 그리드 툴바의 Unit Conversion 버튼, 상태 표시줄 메시지. 3,302건으로 GUI 없는 실행과 같다 |
| SAP GUI 화면 조작 | SAP GUI 에서 직접 눌러 확인. 핫스폿으로 MM03 이동, 두 번 누르기 팝업, 툴바 버튼, 새로 고침, 뒤로 가기가 정상 동작한다. 한국어 로그온의 텍스트도 정상이다 |
| 백그라운드 작업 | 정상 동작 확인. GUI 없는 경로는 ADT 실행으로도 확인했다 |
| 열 너비 | 위의 화면 표시와 조작을 확인한 뒤에 레이아웃 값을 `cwidth_opt = 'X'` 에서 `'A'` 로 바꿨다. 바꾼 뒤 활성화, 단위 테스트, ATC, GUI 없는 실행은 다시 통과했고 화면도 SAP GUI 에서 정상으로 확인했다 |

## 만들면서 확인한 것

- `cl_osql_test_environment` 는 MARC 처럼 대체 오브젝트가 걸린 테이블에도 동작한다. 테스트 자료에 클라이언트(MANDT)를 채우지 않아도 된다.
- `insert_test_data` 에 자재 번호가 든 테이블을 넘기면 S/4HANA 준비도 점검이 필드 길이 확장을 지적한다(우선순위 3). 테이블 타입 그대로 넘기는 것이라 `"#EC CI_FLDEXT_OK[2215424]` 로 표시했다. `SET PARAMETER` 에 자재 번호를 넘기는 줄도 같다.
- 조인에 버퍼 테이블(T001W)이 들어가면 ATC 가 지적한다. 건수가 많은 테이블과 묶어 한 번에 읽는 편이 나은 경우라서 `"#EC CI_BUFFJOIN` 으로 표시했다. 건수가 적으면 버퍼에서 따로 읽는 쪽이 낫다.
- 선택한 줄 번호는 `es_row_no-row_id` 를 쓴다. `LVC_S_ROW-INDEX` 는 NUMC 라서 정수 파라미터에 바로 넘기면 구문 오류가 난다.
- 레이아웃의 `cwidth_opt = 'X'` 는 처음 한 번만 열 너비를 내용에 맞춘다(맞춘 뒤 그리드가 값을 `1` 로 바꾼다). 새로 고쳐서 더 긴 값이 들어와도 너비는 그대로다. `'A'` 는 `refresh_table_display` 를 부를 때마다 다시 맞춘다. 이 템플릿은 `'A'` 를 쓴다. 열 제목은 그리드가 열 너비에 맞는 필드 레이블을 고르게 그대로 두었다.
- 표준 함수의 `TABLES` 파라미터에 넘기는 내부 테이블은 `WITH DEFAULT KEY` 로 선언한다(생성 프로그램). `WITH EMPTY KEY` 로 두면 `RPY_DYNPRO_INSERT` 안쪽 호출에서 타입 불일치 덤프(`CALL_FUNCTION_CONFLICT_TAB_TYP`)가 난다.
- ATC 는 변형을 지정해서 돌린다. 이 시스템의 기본 변형은 ABAP Cloud 용이라 클래식 리포트를 판단하는 기준으로 맞지 않다.
- MCP 의 활성화 응답은 REPOSRC 와 DWINACTIV 로 대조한다. 테스트 인클루드를 두 번째로 저장한 뒤 활성화가 메시지 없이 실패했다(`activated: false`, `checked: false`). REPOSRC 에는 비활성 버전(`R3STATE = 'I'`)이 있는데 비활성 오브젝트 목록(DWINACTIV)에 행이 없었고 같은 소스를 다시 저장해도 풀리지 않았다. 등록 함수 `RS_INSERT_INTO_WORKING_AREA` 는 세션 메모리의 목록 사본에 오브젝트가 있으면 DB 에 쓰지 않는다. 사본에서 먼저 지우고 등록하는 `../tools/zmzcr_worklist_fix.prog.abap`(ZMZCR_WORKLIST_FIX)을 실행한 뒤에는 활성화됐다. 등록만 하는 방식으로는 풀리지 않았다.
