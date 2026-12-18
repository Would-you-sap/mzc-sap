*&---------------------------------------------------------------------*
*& Include ZMZCR_ALVT01 : 전역 선언
*&---------------------------------------------------------------------*
CLASS lcl_event_receiver DEFINITION DEFERRED.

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
  gc_cwidth_always  TYPE lvc_s_layo-cwidth_opt VALUE 'A',   " 열 너비: 새로 고칠 때마다 내용에 맞춘다
  gc_actvt_display  TYPE activ_auth          VALUE '03',    " 권한 액티비티: 조회
  gc_tcode_material TYPE sy-tcode            VALUE 'MM03',  " 자재 조회

  BEGIN OF gc_fcode,                                        " 기능 코드
    back    TYPE sy-ucomm VALUE 'BACK',
    exit    TYPE sy-ucomm VALUE 'EXIT',
    cancel  TYPE sy-ucomm VALUE 'CANC',
    refresh TYPE sy-ucomm VALUE 'REFRESH',                  " GUI 상태: 새로 고침
    units   TYPE sy-ucomm VALUE 'ZUNITS',                   " 그리드 툴바: 단위 환산
  END OF gc_fcode,

  BEGIN OF gc_param,                                        " SET PARAMETER ID
    matnr TYPE memoryid VALUE 'MAT',
    werks TYPE memoryid VALUE 'WRK',
  END OF gc_param,

  BEGIN OF gc_popup,                                        " 상세 팝업 위치
    left   TYPE i VALUE 10,
    right  TYPE i VALUE 90,
    top    TYPE i VALUE 4,
    bottom TYPE i VALUE 16,
  END OF gc_popup.

*----------------------------------------------------------------------*
* 타입
*----------------------------------------------------------------------*
TYPES:
  BEGIN OF gty_s_disp,                       " ALV 한 줄
    werks      TYPE marc-werks,
    werks_name TYPE t001w-name1,
    matnr      TYPE marc-matnr,
    maktx      TYPE makt-maktx,
    mtart      TYPE mara-mtart,
    matkl      TYPE mara-matkl,
    dismm      TYPE marc-dismm,
    dispo      TYPE marc-dispo,
    ekgrp      TYPE marc-ekgrp,
    eisbe      TYPE marc-eisbe,              " 수량: 단위는 MEINS
    minbe      TYPE marc-minbe,              " 수량: 단위는 MEINS
    meins      TYPE mara-meins,
    plifz      TYPE marc-plifz,
  END OF gty_s_disp,
  gty_t_disp TYPE STANDARD TABLE OF gty_s_disp WITH EMPTY KEY.

*----------------------------------------------------------------------*
* 전역 데이터
*----------------------------------------------------------------------*
DATA:
  BEGIN OF gs_sel,                           " SELECT-OPTIONS 참조용 (TABLES 문을 쓰지 않는다)
    werks TYPE marc-werks,
    matnr TYPE marc-matnr,
    mtart TYPE mara-mtart,
    dismm TYPE marc-dismm,
  END OF gs_sel,

  gt_disp    TYPE gty_t_disp,                " ALV 출력 테이블 (그리드가 참조하므로 전역)
  gv_okcode  TYPE sy-ucomm,                  " 화면 0100 의 OK 코드 필드
  gv_refresh TYPE abap_bool.                 " 출력 테이블이 바뀌어 화면을 다시 그려야 함

DATA:
  go_docking        TYPE REF TO cl_gui_docking_container,
  go_splitter       TYPE REF TO cl_gui_splitter_container,
  go_cont_header    TYPE REF TO cl_gui_container,
  go_cont_grid      TYPE REF TO cl_gui_container,
  go_header         TYPE REF TO cl_dd_document,
  go_grid           TYPE REF TO cl_gui_alv_grid,
  go_event_receiver TYPE REF TO lcl_event_receiver.
