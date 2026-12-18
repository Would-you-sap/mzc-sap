# 수정·저장 가능한 ALV 템플릿 (ZMZCR_ALV_ED)

그리드에서 값을 고치고 줄을 추가하거나 지운 뒤 저장하는 리포트의 뼈대다. 구조는 조회 템플릿(`../alv_report`)과 같다. 로컬 클래스 세 개(자료, 화면, 흐름), 전역 변수 세 개, 메서드를 부르는 한 줄짜리 PBO·PAI 모듈이다. 여기에 조회·변경 모드 전환, 잠금, 입력 점검, 저장을 더했다. 예제는 플랜트별 자재 메모 테이블 `ZMZCT_MATMEMO` 를 고친다. 템플릿을 시험하려고 만든 테이블이다.

새 편집 리포트는 이 폴더의 소스를 복사해 이름과 테이블, 점검 규칙을 바꿔 만든다. 조회만 하는 리포트라면 `../alv_report` 를 쓴다.

## 파일과 SAP 오브젝트

| 파일 | SAP 오브젝트 | 내용 |
|---|---|---|
| `zmzcr_alv_ed.prog.abap` | 프로그램 ZMZCR_ALV_ED | 인클루드 선언, START-OF-SELECTION |
| `zmzcr_alv_edt01.prog.abap` | 인클루드 ZMZCR_ALV_EDT01 | 상수, 타입, 전역 데이터 세 개 |
| `zmzcr_alv_edscr.prog.abap` | 인클루드 ZMZCR_ALV_EDSCR | 선택 화면 |
| `zmzcr_alv_edcls.prog.abap` | 인클루드 ZMZCR_ALV_EDCLS | 로컬 클래스 `lcl_data`, `lcl_view`, `lcl_app` |
| `zmzcr_alv_edo01.prog.abap` | 인클루드 ZMZCR_ALV_EDO01 | 화면 0100 PBO 모듈 (메서드 호출 한 줄) |
| `zmzcr_alv_edi01.prog.abap` | 인클루드 ZMZCR_ALV_EDI01 | 화면 0100 PAI 모듈 (메서드 호출 한 줄) |
| `zmzcr_alv_edtst.prog.abap` | 인클루드 ZMZCR_ALV_EDTST | 단위 테스트 |
| `zmzcr_alv_ed.prog.screen_0100.abap` | 화면 0100 흐름 로직 | 참고용. 화면은 생성 프로그램이 만든다 |
| `zmzcr_alv_edgen.prog.abap` | 프로그램 ZMZCR_ALV_EDGEN | 화면 0100, GUI 상태 0100, GUI 제목 0100, 텍스트 풀, 시험용 자료 생성 |
| `zmzct_matmemo.tabl.ddl` | 테이블 ZMZCT_MATMEMO | 예제 테이블 정의 |

## 예제 테이블

`ZMZCT_MATMEMO` 는 플랜트(WERKS)와 자재(MATNR)가 키다. 고치는 필드는 수량(MENGE, 단위는 MEINS), 종료일(DATBI), 비고(REMARK)다. 생성자·생성일(ERNAM, ERDAT)과 변경자·변경일(AENAM, AEDAT)은 저장할 때 프로그램이 채운다. 단위는 자재의 기본 단위를 가져와 넣으므로 화면에서 입력하지 않는다.

테이블 유지보수는 제한(`#RESTRICTED`)으로 두었다. SM30 으로 고칠 수 없어서 이 프로그램이 자료를 바꾸는 유일한 길이다.

## 클래스 구성

| 클래스 | 맡은 일 | 손대지 않는 것 |
|---|---|---|
| `lcl_data` | 조회, 자재에서 오는 값 채우기, 입력 점검, 변경 비교, DB 반영, 잠금, 권한 | 화면, 메시지, COMMIT 과 ROLLBACK |
| `lcl_view` | 화면 0100 의 편집 그리드와 머리글, GUI 상태와 제목, 그리드의 `data_changed` 이벤트, 확인 팝업 | 조회문과 점검 규칙. 둘 다 `lcl_data` 에 요청한다 |
| `lcl_app` | 모드 전환과 저장의 순서, PBO·PAI 수신, COMMIT 과 ROLLBACK, 메시지 | 그리드, 조회문 |

클래스 사이의 경계는 이렇게 정했다.

- 자료 타입을 둘로 나눴다. `gty_s_memo` 는 자료 한 줄이고 `gty_s_disp` 는 거기에 셀 스타일 테이블(`celltab`)을 붙인 그리드 한 줄이다. `lcl_data` 는 `gty_s_memo` 만 주고받는다. 셀 스타일은 화면만 안다.
- 줄마다 신규·변경·삭제 표시를 두지 않는다. `lcl_data` 가 읽은 상태(`mt_saved`)를 들고 있다가 화면의 줄과 비교해 추가, 변경, 삭제를 가른다(`diff`). 지운 줄을 따로 모아 둘 필요가 없고 저장하지 않은 변경이 있는지도 같은 비교로 안다(`has_changes`).
- 점검 규칙은 `validate` 한 곳에 있다. 칸을 고칠 때는 고친 줄 하나를 넘기고 저장할 때는 전체를 넘긴다. 화면 안의 키 중복은 전체를 넘겨야 잡힌다.
- `lcl_data` 는 COMMIT 하지 않는다. `save` 는 DB 반영에 실패하면 `failed` 로 알리고 `lcl_app` 이 `COMMIT WORK` 나 `ROLLBACK WORK` 를 한다.
- 권한 점검(`AUTHORITY-CHECK`)은 protected 메서드 `is_authorized` 로 떼어 두었다. 테스트가 하위 클래스에서 재정의해 결과를 정한다. 이 때문에 `lcl_data` 만 `FINAL` 을 붙이지 않았다.

## 실행 흐름

```
START-OF-SELECTION
  go_app = NEW lcl_app( 선택 화면 값 )     lcl_data, lcl_view 생성
  go_app->run( p_edit )
    may_display( )        조회 권한이 없으면 메시지를 내고 끝낸다
    enter_change_mode( )  p_edit 를 켰을 때만. 권한 → 잠금 → 변경 모드
    load( )               lcl_data->read( ) → lcl_view->set_data( )
    CALL SCREEN 0100      자료가 없어도 연다. 변경 모드에서 줄을 추가할 수 있어야 한다
    unlock( )
화면 0100
  PBO  status_0100        → go_app->pbo_status( )        GUI 상태(조회 모드면 SAVE 제외), 제목
       display_alv_0100   → go_app->pbo_display( )       처음이면 컨테이너·그리드 생성,
                                                         자료가 바뀌었으면 갱신, 입력 가능 여부 맞춤
  PAI  exit_0100          → go_app->pai_exit( )          BACK, EXIT, CANC (기능 유형 E)
       user_command_0100  → go_app->pai_user_command( )  SAVE, TOGGLE, REFRESH
그리드 이벤트 (lcl_view 의 private 메서드)
  on_data_changed    고친 줄마다: 자재가 바뀌었으면 내역·단위 채움 → 점검 → 오류 목록
저장 (lcl_app->save)
  accept_input( )    입력 중인 값을 그리드에서 받는다 (check_changed_data)
  validate( 전체 )   오류가 있으면 첫 오류 칸으로 커서를 옮기고 메시지
  has_changes( )     없으면 메시지만
  save( )            DELETE → INSERT → UPDATE, 관리 필드 채움
  COMMIT WORK        실패면 ROLLBACK WORK
  set_data( )        관리 필드를 화면에 반영하고 새 줄의 키를 잠근다
```

화면 0100 에는 OK 코드 필드(`GV_OKCODE`) 하나만 있다. 도킹 컨테이너를 쓰므로 화면에 컨테이너 영역을 그리지 않는다.

## 화면에서의 동작

| 동작 | 처리 |
|---|---|
| 처음 열 때 | 조회 모드다. 선택 화면의 체크박스(Open in change mode)를 켜면 변경 모드로 연다. 권한이 없거나 남이 잠갔으면 메시지를 내고 조회 모드로 연다 |
| 조회 ↔ 변경 (Ctrl+F1) | 변경으로 갈 때 권한 점검, 잠금, 다시 읽기 순이다. 조회로 갈 때는 저장하지 않은 변경을 확인하고 잠금을 푼 뒤 다시 읽는다 |
| 칸 수정 | 수량, 종료일, 비고를 고칠 수 있다. 칸을 벗어나면 점검한다. 오류는 그리드의 오류 목록에 뜬다 |
| 줄 추가 | 그리드 툴바의 줄 추가 버튼. 새 줄은 플랜트와 자재도 입력한다. 자재를 넣으면 내역과 기본 단위가 채워진다 |
| 줄 삭제 | 그리드 툴바의 줄 삭제 버튼. 저장할 때 DB 에서 지운다 |
| 저장 (Ctrl+S) | 추가·변경·삭제 건수를 메시지로 알린다. 저장한 뒤에도 변경 모드에 남는다. 새로 저장된 줄은 키가 잠긴다 |
| 새로 고침 (F5) | 저장하지 않은 변경이 있으면 버려도 되는지 묻고 다시 읽는다 |
| 뒤로, 종료, 취소 | 저장하지 않은 변경이 있으면 버려도 되는지 묻는다. 나갈 때 잠금을 푼다 |

입력 점검 규칙은 다섯 가지다.

| 규칙 | 오류를 다는 필드 | 적용 |
|---|---|---|
| 플랜트와 자재는 필수 | WERKS, MATNR | 저장할 때. 줄을 채우는 중에는 알리지 않는다 |
| 자재가 그 플랜트에 있어야 한다 (MARC) | MATNR | 새 줄 |
| 이미 저장된 키는 다시 넣을 수 없다 | MATNR | 새 줄. 선택 조건 밖에 저장된 키도 잡는다 |
| 화면 안에 같은 키가 두 줄이면 안 된다 | MATNR | 저장할 때 |
| 종료일은 지난 날짜일 수 없다 | DATBI | 새로 넣었거나 바꾼 경우. 지난 날짜로 저장돼 있던 줄은 손대지 않으면 그대로 둔다 |

## 흔한 작성 방식과 다르게 한 곳

한 프로젝트의 리포트 가운데 그리드에서 직접 고치고 저장하는 262본을 세어 보았다. 다수가 쓰는 방식은 따랐고 빠진 곳이 많은 부분은 템플릿에 넣었다.

| 항목 | 262본에서 | 이 템플릿 |
|---|---|---|
| 잠금 | ENQUEUE 호출 3% | 변경 모드로 들어갈 때 잠근다. 잠금이 없으면 두 사람이 같은 자료를 고쳤을 때 나중 저장이 앞 저장을 덮는다 |
| 권한 | AUTHORITY-CHECK 3% | 조회와 변경을 따로 점검한다 (`S_TABU_NAM`) |
| DB 반영 | Z 테이블에 MODIFY 47% | INSERT, UPDATE, DELETE 를 나눠 쓴다. MODIFY 는 있는 줄을 그대로 덮어써서 생성자·생성일을 지킬 수 없고 남이 먼저 넣은 줄도 모르고 덮는다 |
| COMMIT | 46% | 저장이 끝나면 `COMMIT WORK`, 실패하면 `ROLLBACK WORK` 를 명시한다 |
| 그리드의 줄 편집 기능 | 표준 기능 제외 98% | 줄 추가와 줄 삭제는 표준 버튼을 그대로 쓴다. 복사·붙여넣기·끼워넣기는 키가 잠긴 줄을 복제하므로 뺐다 |
| 입력 이벤트 | `data_changed` 78%, `data_changed_finished` 62% | `data_changed` 하나로 처리한다. 자재에서 오는 값은 `modify_cell` 로 넣으므로 출력 테이블을 직접 고치고 다시 그릴 일이 없다 |
| 이벤트 등록 | `register_edit_event` 88% | 같다. `mc_evt_modified` 로 등록해 칸을 벗어날 때 점검한다 |
| 조회·변경 전환 | `set_ready_for_input` 57% | 같다 |
| 칸 단위 입력 제어 | 스타일 테이블 64% | 같다. 저장된 줄의 키를 잠그는 데 쓴다 |
| 확인 팝업 | `POPUP_TO_CONFIRM` 38% | 저장하지 않은 변경을 버릴 때만 묻는다. 저장할 때는 묻지 않는다 |
| 열 너비 | 전체를 내용에 맞추는 `cwidth_opt = 'X'` 70%, 매번 맞추는 `'A'` 3% (편집 기능이 든 소스 286개 기준) | 전체를 내용에 맞추는 것은 같고 값만 `'A'` 로 써서 새로 고칠 때마다 다시 맞춘다. `'X'` 는 처음 한 번만 맞춰서 저장한 뒤 채워지는 변경자·변경일이 잘린다 |
| 열 제목 | `coltext` 직접 지정 62% (같은 286개 기준) | 딕셔너리의 중간 길이 레이블을 `coltext` 에 넣어 고정한다 |

잠금은 범용 잠금 오브젝트 `E_TABLE` 로 테이블 전체(클라이언트 단위)를 잠근다. 한 번에 한 사람만 변경 모드에 들어갈 수 있다. 여러 사람이 서로 다른 줄을 동시에 고쳐야 하면 전용 잠금 오브젝트를 만들어 `lock` 과 `unlock` 을 바꾼다. 잠금 범위는 `_scope = '1'` 이다. 기본값(2)으로 건 잠금은 `ROLLBACK WORK` 로 풀린다. 저장에 실패해 되돌린 뒤에도 변경 모드가 이어지므로 COMMIT 이나 ROLLBACK 에 풀리지 않는 범위 1 로 건다.

## 단위 테스트

`ZMZCR_ALV_EDTST` 의 `ltcl_data` 가 `lcl_data` 를 시험한다. `cl_osql_test_environment` 로 ZMZCT_MATMEMO, MARC, MARA, MAKT 를 테스트용 대역으로 바꿔 끼운다. INSERT, UPDATE, DELETE 도 대역으로 가므로 실제 테이블은 바뀌지 않는다. 권한 점검은 `lcl_data` 를 상속한 `ltd_data` 가 `is_authorized` 를 재정의해 테스트가 지정한 액티비티만 거부한다.

| 테스트 메서드 | 확인하는 것 |
|---|---|
| `reads_selected_rows_sorted` | 선택 조건이 적용되고 플랜트, 자재 순으로 정렬된다. 자재 내역이 없어도 줄은 남는다 |
| `checks_authorization` | 조회 권한과 변경 권한을 따로 본다 |
| `derives_text_and_unit` | 자재 내역과 기본 단위를 채운다. 없는 자재면 앞서 채운 값을 비운다 |
| `flags_missing_keys` | 플랜트와 자재가 비면 각각 오류를 낸다 |
| `flags_material_not_in_plant` | 플랜트에 없는 자재를 짚는다 |
| `flags_key_stored_elsewhere` | 선택 조건 밖에 이미 저장된 키를 새로 넣으면 오류를 낸다 |
| `flags_duplicate_new_rows` | 같은 키가 두 줄이면 뒤에 나온 줄을 짚는다 |
| `checks_date_only_when_changed` | 지난 종료일은 새로 넣거나 바꿨을 때만 오류다 |
| `detects_changes` | 변경, 삭제, 추가를 알아챈다. 표시용 필드만 달라진 것은 변경으로 보지 않는다 |
| `saves_insert_update_delete` | 추가·변경·삭제가 한 번에 반영된다. 건수와 관리 필드가 맞다 |
| `fails_when_key_added_meanwhile` | 읽은 뒤 남이 같은 키를 넣었으면 실패로 돌려준다. 남의 줄은 덮지 않는다 |

실행 방법은 조회 템플릿과 같다. SE38 이나 ADT 에서 Ctrl+Shift+F10 을 누르거나 MCP 의 `RunAtcCheck` 에 변형 `SWF_ABAP_UNIT` 을 준다.

`lcl_view` 와 `lcl_app` 에는 테스트를 두지 않았다. GUI 컨트롤과 화면 호출이 대부분이라 SAP GUI 에서 직접 본다.

## 텍스트 규칙

조회 템플릿과 같다. 소스에는 영어 리터럴과 텍스트 심볼 번호를 함께 쓰고(`'No changes to save.'(m04)`) 텍스트 풀은 영어(E)와 한국어(3) 두 벌을 만든다.

텍스트 심볼 번호: `e` 입력 점검 오류, `f` 열 제목, `h` 머리글, `m` 메시지, `p` 팝업 제목, `q` 확인 질문, `s` 선택 화면 블록, `t` 화면 제목.

입력 점검 오류(`e`)는 그리드의 오류 목록에 메시지 변수 하나로 들어간다. 메시지 변수는 50자라서 영어와 한국어 모두 그 안에 맞춘다.

## 화면, GUI 상태, 텍스트 만들기

`ZMZCR_ALV_EDGEN` 을 실행한다. 대상 프로그램 이름(`P_PROG`, 기본값 `ZMZCR_ALV_ED`)을 받아 화면 0100, GUI 상태 0100, GUI 제목 0100, 텍스트 풀(E, 3)을 만들고 활성화한다. 대상이 로컬 패키지(`$TMP`)일 때만 동작한다. 다시 실행하면 같은 내용으로 덮어쓴다. `P_DEMO` 를 켜 두면(기본값) 예제 테이블이 비어 있을 때 시스템의 자재 5건으로 시험용 줄을 넣는다. 테이블에 한 줄이라도 있으면 넣지 않는다.

SE51, SE41 에서 직접 만들 때는 이렇게 한다. 화면 0100 은 일반 화면에 OK 코드 필드 `GV_OKCODE` 를 두고 흐름 로직은 `zmzcr_alv_ed.prog.screen_0100.abap` 대로 넣는다. GUI 상태 0100 은 아래와 같다. GUI 제목 0100 은 `&1` 이다.

| 기능 코드 | 키 | 위치 | 기능 유형 |
|---|---|---|---|
| BACK | F3 | 표준 툴바 | E |
| EXIT | Shift+F3 | 표준 툴바 | E |
| CANC | F12 | 표준 툴바 | E |
| SAVE | Ctrl+S | 표준 툴바 | 일반 |
| TOGGLE | Ctrl+F1 | 애플리케이션 툴바 (아이콘 `ICON_TOGGLE_DISPLAY_CHANGE`) | 일반 |
| REFRESH | F5 | 애플리케이션 툴바 | 일반 |

조회 모드에서 SAVE 를 끄는 것은 프로그램이 한다(`SET PF-STATUS ... EXCLUDING`). GUI 상태는 하나만 만든다.

## 새 프로그램을 만들 때 바꿀 곳

1. 이름: `ZMZCR_ALV_ED` 를 새 프로그램 이름으로 바꾼다(인클루드 이름 포함). 머리말의 Module, Title, Author, Create Date 를 채운다.
2. `T01`: 저장 대상 테이블 `gc_table`, 자료 구조 `gty_s_memo`, 필드 이름 상수 `gc_field`, 조회 조건 구조 `gty_s_selection`, 선택 화면 참조 구조 `gs_sel`.
3. `SCR`: 선택 조건. 조건을 바꾸면 메인 프로그램의 START-OF-SELECTION 에서 넘기는 값도 맞춘다.
4. `CLS` 의 `lcl_data`: `read` 의 조회문, `derive` 가 채우는 필드, `validate` 의 규칙, `diff` 에서 비교하는 필드, `save` 의 관리 필드, 키 타입 `ty_s_key`, `is_authorized` 의 권한 오브젝트. 줄 단위로 잠그려면 `lock` 과 `unlock` 도 바꾼다.
5. `CLS` 의 `lcl_view`: `build_fieldcat` 의 입력 열과 키, `set_data` 에서 잠그는 키 열, `on_data_changed` 에서 다시 채우는 필드, `excluded_functions`. 열 너비는 `show_grid` 의 레이아웃 값 `cwidth_opt = 'A'` 하나로 정한다. 입력 열의 너비를 고정하고 싶으면 이 값을 빼고 `build_fieldcat` 에서 열마다 `outputlen` 을 정한다.
6. `TST`: 조회문과 규칙을 바꾸면 테스트 자료와 기대값도 바꾼다. 프로그램이 읽고 쓰는 테이블은 `class_setup` 의 대역 목록에 모두 있어야 한다. 빠진 테이블은 실제 자료를 읽고 쓴다.
7. 텍스트: 소스의 리터럴을 바꾸면 `ZMZCR_ALV_EDGEN` 의 `write_textpools` 도 같이 바꾼다.

## 검증 결과 (S/4HANA 2023, 2026-12-18)

| 항목 | 결과 |
|---|---|
| 활성화 | 프로그램, 인클루드 6개, 생성 프로그램 모두 활성 버전만 있음 (REPOSRC, DWINACTIV 대조). 시스템에서 읽은 소스 8개가 이 폴더의 파일과 같음 |
| 화면·GUI 상태·텍스트 | D020S 에 화면 0100, RSMPTEXTS 에 GUI 상태·기능·제목 14건, REPOTEXT 에 E 와 3. 예제 테이블에 시험용 5건 |
| ATC `S4HANA_READINESS_2023` | 두 프로그램 모두 지적 0건 |
| 단위 테스트 (ATC `SWF_ABAP_UNIT`) | 11개 통과, 지적 0건. 권한 액티비티 상수를 일부러 틀리게 넣었을 때 `checks_authorization` 만 우선순위 1 로 잡히는 것을 본 뒤 되돌렸다 |
| 실행 (GUI 없는 ADT 실행) | 정상 종료, 덤프 없음. 프로파일러 기록에서 권한 점검 1회, 예제 테이블 조회 1회, 화면 0100 의 PBO 모듈 두 개, 그리드의 목록 출력 경로를 확인. 도킹 컨테이너는 만들지 않았고 잠금도 걸지 않았다. 체크박스를 끈 기본값으로 돌린 것이라 변경 모드를 요청한 채 GUI 없이 실행하는 경우는 보지 못했다 |
| SAP GUI 화면 표시와 기본 조작 | SE38 실행 화면으로 확인(영어 로그온). 선택 화면의 블록 제목·라벨·체크박스, 조회 모드의 제목과 머리글과 5건, 조회 모드에서 저장 버튼과 그리드의 줄 편집 버튼이 없는 것, 변경 모드로 바꾼 뒤의 제목·머리글·저장 버튼·줄 추가와 삭제 버튼, 입력되는 칸(수량, 종료일, 비고)과 잠긴 키, 수량과 종료일을 고쳐 저장한 뒤 변경자·변경일이 채워진 것 |
| 열 너비와 열 제목 | 처음 화면(`cwidth_opt = 'X'`)에서 빈 종료일 열이 제목 `to` 너비로 줄어 입력할 자리가 없었고 저장한 뒤 변경자·변경일이 잘려 보였다. 제목을 중간 길이 레이블로 고정한 것은 조회 모드 화면에서 확인했다(Valid To, Base Unit, Changed By). 너비는 입력 열을 딕셔너리 길이로 고정해 보았으나 자재(40자)와 비고(60자) 열이 지나치게 넓게 나와 전체를 내용에 맞추고 새로 고칠 때마다 다시 맞추는 `cwidth_opt = 'A'` 로 바꿨다. 바꾼 뒤 활성화, 단위 테스트, ATC 는 다시 통과했다. 바꾼 뒤의 화면은 SAP GUI 에서 정상으로 확인했다 |
| SAP GUI 의 나머지 조작 | 확인 전. 아래 목록대로 직접 눌러 봐야 한다 |
| 한국어 로그온의 텍스트 | 확인 전 |
| 백그라운드 작업 | 확인 전. GUI 없는 경로에서는 변경 모드로 들어가지 않고 목록으로 출력하게 만들었다. 체크박스를 켠 변형으로도 돌려 봐야 한다 |

SAP GUI 에서 더 볼 것은 다음과 같다.

1. 변경 모드에 있는 동안 SM12 에 잠금 한 건이 보인다. 저장된 줄의 플랜트와 자재에는 입력되지 않는다.
2. 다른 세션에서 같은 프로그램을 변경 모드로 열면 잠근 사용자를 알리는 메시지가 나오고 조회 모드로 열린다.
3. 저장하면 추가·변경·삭제 건수 메시지가 나온다.
4. 줄을 추가하면 새 줄에서 플랜트와 자재를 입력할 수 있다(F4 포함). 자재를 넣으면 내역과 단위가 채워진다.
5. 새 줄에 플랜트에 없는 자재나 이미 저장된 키를 넣으면 오류 목록이 뜬다. 종료일에 지난 날짜를 넣어도 같다.
6. 오류가 뜬 칸을 고치지 않고 저장을 누르면 저장되지 않고 오류 목록이 다시 뜬다.
7. 같은 키를 두 줄 넣거나 키를 비운 채 저장하면 메시지가 나오고 커서가 그 칸으로 간다.
8. 줄을 지우고 저장하면 삭제 건수가 나온다.
9. 저장하지 않은 채 새로 고침, 뒤로, 조회 전환을 누르면 확인 팝업이 뜬다. 아니오를 고르면 화면에 남는다.
10. 뒤로 나가면 선택 화면으로 돌아가고 SM12 의 잠금이 없어진다.
11. 선택 화면의 Open in change mode 를 켜고 실행하면 바로 변경 모드로 열린다.
12. Open in change mode 를 켠 채 백그라운드로 실행하면 스풀에 목록이 나오고 SM12 에 잠금이 남지 않는다.

## 만들면서 확인한 것

그리드의 동작은 표준 클래스 `CL_GUI_ALV_GRID` 와 `CL_ALV_CHANGED_DATA_PROTOCOL` 의 소스를 읽어 확인했다.

- `data_changed` 이벤트가 올 때 출력 테이블은 아직 바뀌지 않았다. 고친 줄의 새 값은 프로토콜 객체의 `mp_mod_rows` 에 있다. 줄 타입은 출력 테이블과 같고 `mt_mod_cells` 의 TABIX 가 그 안의 줄 번호다.
- `modify_cell` 에는 내부 형식의 값을 `i_row_id` 와 함께 넘긴다. 고친 칸이 하나도 없는 줄에 부르면 인덱스 0 으로 MODIFY 가 실행돼 덤프가 난다.
- `add_protocol_entry` 에 넘기는 필드 이름은 필드 카탈로그에 있어야 한다. 없으면 이벤트가 끝난 뒤 그리드가 X 메시지를 낸다. 오류(E)를 단 칸은 출력 테이블에 반영되지 않고 같은 줄의 다른 칸은 반영된다.
- `check_changed_data` 는 화면에서 고친 것이 없으면 이벤트를 올리지 않고 유효하다고 돌려준다. 그래서 저장 전에 전체 점검(`validate`)을 한 번 더 한다.
- `set_ready_for_input` 을 GUI 없이 0 이 아닌 값으로 부르면 X 메시지로 끝난다. GUI 없는 실행에서는 `set_table_for_first_display` 가 목록을 내보내면서 화면을 끝내서 그 뒤의 줄(`register_edit_event`, `set_ready_for_input`)까지 가지 않았다. `display` 에도 그 앞에서 화면을 끝내는 분기를 두었다.
- 셀 스타일 테이블 `LVC_T_STYL` 은 FIELDNAME 이 키인 정렬 테이블이다. APPEND 로 채우지 않는다.
- 레이아웃의 `cwidth_opt = 'X'` 는 처음 한 번만 열 너비를 내용에 맞춘다(맞춘 뒤 그리드가 값을 `1` 로 바꾼다). 비어 있는 열은 제목 너비로 줄고 나중에 값이 들어와도 그대로다. `'A'` 는 그리드를 새로 고칠 때마다 다시 맞춘다. `refresh_table_display` 와 `set_ready_for_input` 이 같은 처리를 거치므로 저장한 뒤와 모드를 바꾼 뒤에 너비가 다시 잡힌다. 이 템플릿은 `'A'` 를 쓴다. 열마다 따로 정하려면 레이아웃 값을 비우고 필드 카탈로그의 `col_opt`(`'X'` 한 번, `'A'` 매번)와 `outputlen` 을 쓴다.
- 열 제목(`coltext`)을 비워 두면 그리드가 열 너비에 맞는 필드 레이블을 고른다. 내용이 없는 열에서는 가장 짧은 레이블이 뽑혀 종료일이 `to`, 변경자가 `By` 로 나왔다. 중간 길이 레이블(`scrtext_m`)을 `coltext` 에 넣어 고정했다. 번역은 딕셔너리의 것을 그대로 쓴다.
- 메서드가 돌려준 테이블에 테이블 표현식을 바로 붙일 수 없다(`stored_rows( )[ ... ]` 는 구문 오류). 변수에 받은 뒤 읽는다.
- S/4HANA 준비도 점검은 자재 번호가 든 구조에 `ASSIGN COMPONENT` 를 쓰면 필드 길이 확장을 지적한다(우선순위 3). 처음에 두 곳이 걸려서 동적 접근을 없앴다. 고친 줄은 `mp_mod_rows` 에서 타입이 정해진 필드 심볼로 읽고, 필수 값 오류는 `gty_s_error-required` 로 구분한다. 생성 프로그램에서는 자재 번호가 든 테이블의 `lines( )` 를 WRITE 에 바로 넣은 줄이 걸렸다(우선순위 2). 변수에 받아 출력하게 바꿨다.
- `cl_osql_test_environment` 의 대역은 INSERT, UPDATE, DELETE 도 받는다. 키가 겹치는 INSERT 는 실제 테이블처럼 실패한다.
- 선언 인클루드를 두 번째로 저장한 뒤 활성화가 메시지 없이 실패했다. REPOSRC 에 비활성 버전이 있는데 DWINACTIV 에 행이 없는 상태였다. `../tools/zmzcr_worklist_fix.prog.abap`(ZMZCR_WORKLIST_FIX)을 실행한 뒤 다시 활성화하니 풀렸다. 조회 템플릿을 만들 때 본 것과 같은 현상이다.
