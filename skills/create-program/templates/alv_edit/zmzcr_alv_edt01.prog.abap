*&---------------------------------------------------------------------*
*& Include ZMZCR_ALV_EDT01 : 전역 선언
*&---------------------------------------------------------------------*
*& 전역 변수는 화면이 요구하는 세 가지만 둔다: 선택 화면 참조용 구조,
*& 화면 0100 의 OK 코드 필드, 애플리케이션 객체. 나머지 상태는 클래스가 가진다.
*&---------------------------------------------------------------------*
CLASS lcl_app DEFINITION DEFERRED.

*----------------------------------------------------------------------*
* 상수
*----------------------------------------------------------------------*
CONSTANTS:
  gc_dynnr_main     TYPE sy-dynnr            VALUE '0100',  " ALV 화면
  gc_pf_status      TYPE sy-pfkey            VALUE '0100',  " GUI 상태
  gc_titlebar       TYPE c LENGTH 20         VALUE '0100',  " GUI 제목
  gc_dock_extension TYPE i                   VALUE 5000,    " 화면보다 크게 잡아 전체를 채운다
  gc_header_height  TYPE i                   VALUE 7,       " 머리글 영역 높이(%)
  gc_sel_mode       TYPE lvc_s_layo-sel_mode VALUE 'A',     " 행·열 선택, 선택 버튼 표시
  gc_variant_save   TYPE c LENGTH 1          VALUE 'A',     " 레이아웃 저장: 사용자용·공용 모두
  gc_table          TYPE tabname             VALUE 'ZMZCT_MATMEMO',  " 저장 대상 테이블 (권한, 잠금, 입력 도움말)
  gc_stylefname     TYPE lvc_fname           VALUE 'CELLTAB',        " 출력 테이블의 셀 스타일 필드
  gc_cwidth_always  TYPE lvc_s_layo-cwidth_opt VALUE 'A',   " 열 너비: 새로 고칠 때마다 내용에 맞춘다
  gc_answer_yes     TYPE c LENGTH 1          VALUE '1',     " POPUP_TO_CONFIRM: 예

  BEGIN OF gc_actvt,                                        " 권한 액티비티
    change  TYPE activ_auth VALUE '02',
    display TYPE activ_auth VALUE '03',
  END OF gc_actvt,

  BEGIN OF gc_fcode,                                        " 기능 코드
    back    TYPE sy-ucomm VALUE 'BACK',
    exit    TYPE sy-ucomm VALUE 'EXIT',
    cancel  TYPE sy-ucomm VALUE 'CANC',
    save    TYPE sy-ucomm VALUE 'SAVE',
    toggle  TYPE sy-ucomm VALUE 'TOGGLE',                   " 조회 <-> 변경
    refresh TYPE sy-ucomm VALUE 'REFRESH',
  END OF gc_fcode,

  BEGIN OF gc_field,                                        " 그리드 필드 이름
    werks  TYPE lvc_fname VALUE 'WERKS',
    matnr  TYPE lvc_fname VALUE 'MATNR',
    maktx  TYPE lvc_fname VALUE 'MAKTX',
    menge  TYPE lvc_fname VALUE 'MENGE',
    meins  TYPE lvc_fname VALUE 'MEINS',
    datbi  TYPE lvc_fname VALUE 'DATBI',
    remark TYPE lvc_fname VALUE 'REMARK',
  END OF gc_field,

  BEGIN OF gc_msg,                                          " 오류 목록에 쓰는 범용 메시지 (&1&2&3&4)
    id     TYPE symsgid VALUE '00',
    number TYPE symsgno VALUE '001',
    error  TYPE symsgty VALUE 'E',
  END OF gc_msg,

  BEGIN OF gc_lock,                                         " 잠금
    exclusive    TYPE enqmode    VALUE 'E',
    " 범위 1: COMMIT WORK 나 ROLLBACK WORK 로 풀리지 않는다. 저장한 뒤에도,
    " 저장에 실패해 되돌린 뒤에도 변경 모드에 있는 동안은 잠금이 남아야 한다
    scope_dialog TYPE c LENGTH 1 VALUE '1',
  END OF gc_lock.

*----------------------------------------------------------------------*
* 타입
*----------------------------------------------------------------------*
TYPES:
  BEGIN OF gty_s_memo,                       " 자료 한 줄. 조회 클래스와 화면 사이를 오간다
    werks  TYPE zmzct_matmemo-werks,
    matnr  TYPE zmzct_matmemo-matnr,
    maktx  TYPE makt-maktx,                  " 표시용. 자재에서 가져온다
    menge  TYPE zmzct_matmemo-menge,         " 수량: 단위는 MEINS
    meins  TYPE zmzct_matmemo-meins,         " 자재의 기본 단위. 자재에서 가져온다
    datbi  TYPE zmzct_matmemo-datbi,
    remark TYPE zmzct_matmemo-remark,
    ernam  TYPE zmzct_matmemo-ernam,
    erdat  TYPE zmzct_matmemo-erdat,
    aenam  TYPE zmzct_matmemo-aenam,
    aedat  TYPE zmzct_matmemo-aedat,
  END OF gty_s_memo,
  gty_t_memo TYPE STANDARD TABLE OF gty_s_memo WITH EMPTY KEY.

" 그리드 한 줄 = 자료 + 셀 스타일. 스타일은 화면만 아는 것이라 자료 타입과 나눠 둔다
TYPES BEGIN OF gty_s_disp.
INCLUDE TYPE gty_s_memo.
TYPES   celltab TYPE lvc_t_styl.
TYPES END OF gty_s_disp.

TYPES:
  gty_t_disp TYPE STANDARD TABLE OF gty_s_disp WITH EMPTY KEY,

  BEGIN OF gty_s_error,                      " 입력 점검 결과 한 건
    row       TYPE i,                        " 점검에 넘긴 테이블 안의 줄 번호
    fieldname TYPE lvc_fname,
    text      TYPE symsgv,                   " 메시지 변수 하나에 담는다. 50자를 넘기지 않는다
    required  TYPE abap_bool,                " 필수 값이 비어 있다는 오류
  END OF gty_s_error,
  gty_t_error TYPE STANDARD TABLE OF gty_s_error WITH EMPTY KEY,

  BEGIN OF gty_s_save_result,                " 저장 결과
    inserted TYPE i,
    updated  TYPE i,
    deleted  TYPE i,
    failed   TYPE abap_bool,                 " DB 반영 실패. 부른 쪽이 ROLLBACK 한다
  END OF gty_s_save_result,

  BEGIN OF gty_s_selection,                  " 선택 화면 입력값. 조회 클래스에 넘긴다
    werks TYPE RANGE OF zmzct_matmemo-werks,
    matnr TYPE RANGE OF zmzct_matmemo-matnr,
  END OF gty_s_selection.

*----------------------------------------------------------------------*
* 전역 데이터
*----------------------------------------------------------------------*
DATA:
  BEGIN OF gs_sel,                           " SELECT-OPTIONS 참조용 (TABLES 문을 쓰지 않는다)
    werks TYPE zmzct_matmemo-werks,
    matnr TYPE zmzct_matmemo-matnr,
  END OF gs_sel,

  gv_okcode TYPE sy-ucomm,                   " 화면 0100 의 OK 코드 필드
  go_app    TYPE REF TO lcl_app.             " 애플리케이션 객체
