"! 함수·RFC 템플릿: 플랜트별 자재 메모 읽기와 저장.
"! 원격 호출 가능 함수 모듈(함수 그룹 ZMZC_MATMEMO)은 파라미터를 받아 이 클래스로
"! 넘기기만 한다. 권한, 잠금, 입력 점검, 저장, 메시지는 모두 여기에 있다.
"! 화면이 없는 곳에서 불리므로 MESSAGE 문, 팝업, WRITE 를 쓰지 않고 결과는
"! BAPIRET2 테이블로 돌려준다.
CLASS zcl_mzc_matmemo DEFINITION
  PUBLIC
  CREATE PUBLIC.

  PUBLIC SECTION.
    CONSTANTS:
      BEGIN OF c_msgty,                        " 돌려주는 메시지의 유형 (BAPIRET2-TYPE)
        error   TYPE symsgty VALUE 'E',
        warning TYPE symsgty VALUE 'W',
        success TYPE symsgty VALUE 'S',
      END OF c_msgty,

      BEGIN OF c_parameter,                    " 메시지가 가리키는 파라미터 (BAPIRET2-PARAMETER)
        werks TYPE bapiret2-parameter VALUE 'IV_WERKS',
        memo  TYPE bapiret2-parameter VALUE 'IT_MEMO',
      END OF c_parameter,

      BEGIN OF c_field,                        " 메시지가 가리키는 필드 (BAPIRET2-FIELD)
        werks TYPE bapiret2-field VALUE 'WERKS',
        matnr TYPE bapiret2-field VALUE 'MATNR',
        datbi TYPE bapiret2-field VALUE 'DATBI',
      END OF c_field.

    "! 플랜트의 메모를 플랜트, 자재 순으로 읽는다.
    "! 건수 제한(0 은 제한 없음)에 걸리면 경고 메시지를 하나 붙인다.
    "! 읽은 것이 없으면 빈 테이블만 돌려주고 메시지는 없다
    METHODS get_list
      IMPORTING
        iv_werks    TYPE werks_d
        iv_matnr    TYPE matnr OPTIONAL
        iv_max_rows TYPE i DEFAULT 0
      EXPORTING
        et_memo     TYPE zmzctt_matmemo
        et_return   TYPE bapiret2_t.

    "! 넘겨받은 줄을 키(플랜트, 자재)로 찾아 없으면 추가하고 달라졌으면 변경한다.
    "! 한 줄이라도 오류면 아무것도 저장하지 않는다. LUW 도 여기서 끝낸다
    "! (저장하면 COMMIT WORK, 아니면 ROLLBACK WORK).
    "! 단위와 관리 필드(생성·변경 정보)는 호출자가 보낸 값을 쓰지 않는다
    METHODS save
      IMPORTING
        it_memo          TYPE zmzctt_matmemo
        iv_testrun       TYPE abap_bool DEFAULT abap_false
      RETURNING
        VALUE(rt_return) TYPE bapiret2_t.

  PROTECTED SECTION.
    CONSTANTS:
      BEGIN OF c_actvt,                        " 권한 액티비티
        change  TYPE activ_auth VALUE '02',
        display TYPE activ_auth VALUE '03',
      END OF c_actvt.

    " 시스템에 닿는 네 곳은 메서드로 떼어 둔다. 단위 테스트가 재정의해서
    " 결과를 정하고 무엇이 불렸는지 본다
    METHODS is_authorized
      IMPORTING
        iv_actvt             TYPE activ_auth
      RETURNING
        VALUE(rv_authorized) TYPE abap_bool.

    "! 남이 잠갔으면 그 사용자를 돌려준다
    METHODS lock
      EXPORTING
        ev_locked_by     TYPE sy-uname
      RETURNING
        VALUE(rv_locked) TYPE abap_bool.

    METHODS unlock.

    METHODS end_luw
      IMPORTING
        iv_commit TYPE abap_bool.

  PRIVATE SECTION.
    CONSTANTS:
      c_table TYPE tabname VALUE 'ZMZCT_MATMEMO',     " 저장 대상 테이블 (권한, 잠금)

      BEGIN OF c_msg,                          " 범용 메시지 (&1&2&3&4). 문장은 텍스트 심벌에 둔다
        id     TYPE symsgid VALUE '00',
        number TYPE symsgno VALUE '001',
      END OF c_msg,

      BEGIN OF c_lock,                         " 잠금
        exclusive    TYPE enqmode    VALUE 'E',
        " 범위 1: COMMIT WORK 나 ROLLBACK WORK 로 풀리지 않는다. LUW 를 끝낸 뒤
        " 직접 푼다. 프로그램이 중간에 죽으면 세션과 함께 풀린다
        scope_dialog TYPE c LENGTH 1 VALUE '1',
      END OF c_lock.

    TYPES:
      BEGIN OF ty_s_key,
        werks TYPE zmzct_matmemo-werks,
        matnr TYPE zmzct_matmemo-matnr,
      END OF ty_s_key,
      ty_t_key TYPE SORTED TABLE OF ty_s_key WITH UNIQUE KEY werks matnr,

      BEGIN OF ty_s_material,                  " 플랜트에 있는 자재와 그 기본 단위
        werks TYPE marc-werks,
        matnr TYPE marc-matnr,
        meins TYPE mara-meins,
      END OF ty_s_material,
      ty_t_material TYPE SORTED TABLE OF ty_s_material WITH UNIQUE KEY werks matnr,

      ty_t_stored   TYPE SORTED TABLE OF zmzct_matmemo WITH UNIQUE KEY werks matnr,
      ty_t_db       TYPE STANDARD TABLE OF zmzct_matmemo WITH EMPTY KEY.

    METHODS read_materials
      IMPORTING
        it_memo            TYPE zmzctt_matmemo
      RETURNING
        VALUE(rt_material) TYPE ty_t_material.

    "! 넘겨받은 키로 지금 저장돼 있는 줄
    METHODS read_stored
      IMPORTING
        it_memo          TYPE zmzctt_matmemo
      RETURNING
        VALUE(rt_stored) TYPE ty_t_stored.

    "! 입력 점검. 메시지마다 줄 번호와 필드를 단다
    METHODS validate
      IMPORTING
        it_memo          TYPE zmzctt_matmemo
        it_material      TYPE ty_t_material
        it_stored        TYPE ty_t_stored
      RETURNING
        VALUE(rt_return) TYPE bapiret2_t.

    "! 점검을 통과한 줄을 DB 에 반영한다. COMMIT 은 하지 않는다
    METHODS write
      IMPORTING
        it_memo           TYPE zmzctt_matmemo
        it_material       TYPE ty_t_material
        it_stored         TYPE ty_t_stored
      EXPORTING
        ev_inserted       TYPE i
        ev_updated        TYPE i
      RETURNING
        VALUE(rv_written) TYPE abap_bool.

    METHODS new_message
      IMPORTING
        iv_type          TYPE symsgty
        iv_text          TYPE csequence
        iv_parameter     TYPE bapiret2-parameter OPTIONAL
        iv_row           TYPE i DEFAULT 0
        iv_field         TYPE bapiret2-field OPTIONAL
      RETURNING
        VALUE(rs_return) TYPE bapiret2.

    METHODS lock_argument
      RETURNING
        VALUE(rv_varkey) TYPE rstable-varkey.
ENDCLASS.



CLASS zcl_mzc_matmemo IMPLEMENTATION.
  METHOD get_list.
    DATA lt_matnr TYPE RANGE OF zmzct_matmemo-matnr.

    CLEAR: et_memo, et_return.

    IF is_authorized( c_actvt-display ) = abap_false.
      et_return = VALUE #( ( new_message( iv_type = c_msgty-error
                                          iv_text = 'No authorization to display the data.'(m01) ) ) ).
      RETURN.
    ENDIF.

    IF iv_werks IS INITIAL.
      et_return = VALUE #( ( new_message( iv_type      = c_msgty-error
                                          iv_text      = 'Enter a plant.'(e01)
                                          iv_parameter = c_parameter-werks ) ) ).
      RETURN.
    ENDIF.

    IF iv_matnr IS NOT INITIAL.
      lt_matnr = VALUE #( ( sign = 'I' option = 'EQ' low = iv_matnr ) ).
    ENDIF.

    " 건수 제한이 있으면 한 줄 더 읽는다. 더 읽히면 자료가 남은 것이다.
    " UP TO 0 ROWS 는 제한 없이 읽는다
    DATA(lv_up_to) = COND i( WHEN iv_max_rows > 0 THEN iv_max_rows + 1 ).

    SELECT werks, matnr, menge, meins, datbi, remark, ernam, erdat, aenam, aedat
      FROM zmzct_matmemo
      WHERE werks = @iv_werks
        AND matnr IN @lt_matnr
      ORDER BY werks, matnr
      INTO CORRESPONDING FIELDS OF TABLE @et_memo
      UP TO @lv_up_to ROWS.

    IF iv_max_rows > 0 AND lines( et_memo ) > iv_max_rows.
      DELETE et_memo FROM iv_max_rows + 1.
      et_return = VALUE #( ( new_message(
                               iv_type = c_msgty-warning
                               iv_text = replace( val  = 'Result limited to &1 rows. More rows exist.'(m08)
                                                  sub  = '&1'
                                                  with = |{ iv_max_rows }| ) ) ) ).
    ENDIF.
  ENDMETHOD.

  METHOD save.
    DATA: lv_locked_by TYPE sy-uname,
          lv_inserted  TYPE i,
          lv_updated   TYPE i.

    IF is_authorized( c_actvt-change ) = abap_false.
      rt_return = VALUE #( ( new_message( iv_type = c_msgty-error
                                          iv_text = 'No authorization to change the data.'(m02) ) ) ).
      RETURN.
    ENDIF.

    IF it_memo IS INITIAL.
      rt_return = VALUE #( ( new_message( iv_type      = c_msgty-error
                                          iv_text      = 'No data was transferred.'(m04)
                                          iv_parameter = c_parameter-memo ) ) ).
      RETURN.
    ENDIF.

    " 시험 실행도 잠근다. 실제로 저장할 때와 같은 조건에서 점검해야 결과가 같다
    IF lock( IMPORTING ev_locked_by = lv_locked_by ) = abap_false.
      rt_return = VALUE #( ( new_message(
                               iv_type = c_msgty-error
                               iv_text = replace( val  = 'The data is locked by &1.'(m03)
                                                  sub  = '&1'
                                                  with = lv_locked_by ) ) ) ).
      RETURN.
    ENDIF.

    " 점검과 저장이 같은 내용을 보도록 한 번만 읽어 둘 다에 넘긴다
    DATA(lt_material) = read_materials( it_memo ).
    DATA(lt_stored)   = read_stored( it_memo ).

    rt_return = validate( it_memo     = it_memo
                          it_material = lt_material
                          it_stored   = lt_stored ).

    IF rt_return IS INITIAL AND iv_testrun = abap_false.
      IF write( EXPORTING it_memo     = it_memo
                          it_material = lt_material
                          it_stored   = lt_stored
                IMPORTING ev_inserted = lv_inserted
                          ev_updated  = lv_updated ) = abap_false.
        rt_return = VALUE #( ( new_message( iv_type = c_msgty-error
                                            iv_text = 'Save failed. Nothing was changed.'(m05) ) ) ).
      ENDIF.
    ENDIF.

    " 한 줄이라도 오류면 아무것도 남기지 않는다. RFC 가 끝나면 DB 커밋이 저절로
    " 일어나므로 돌아가기 전에 여기서 LUW 를 끝낸다
    DATA(lv_failed) = xsdbool( rt_return IS NOT INITIAL ).

    end_luw( xsdbool( lv_failed = abap_false AND iv_testrun = abap_false ) ).
    unlock( ).

    IF lv_failed = abap_true.
      RETURN.
    ENDIF.

    IF iv_testrun = abap_true.
      rt_return = VALUE #( ( new_message( iv_type = c_msgty-success
                                          iv_text = 'Test run: no errors. Nothing was saved.'(m07) ) ) ).
      RETURN.
    ENDIF.

    DATA(lv_text) = replace( val  = 'Saved: &1 added, &2 changed.'(m06)
                             sub  = '&1'
                             with = |{ lv_inserted }| ).
    lv_text = replace( val = lv_text sub = '&2' with = |{ lv_updated }| ).
    rt_return = VALUE #( ( new_message( iv_type = c_msgty-success
                                        iv_text = lv_text ) ) ).
  ENDMETHOD.

  METHOD read_materials.
    IF it_memo IS INITIAL.
      RETURN.
    ENDIF.

    " 줄마다 읽지 않고 한 번에 읽는다
    SELECT c~werks, c~matnr, a~meins
      FROM marc AS c
             INNER JOIN mara AS a ON a~matnr = c~matnr
      FOR ALL ENTRIES IN @it_memo
      WHERE c~werks = @it_memo-werks
        AND c~matnr = @it_memo-matnr
      INTO TABLE @rt_material.
  ENDMETHOD.

  METHOD read_stored.
    IF it_memo IS INITIAL.
      RETURN.
    ENDIF.

    SELECT werks, matnr, menge, meins, datbi, remark, ernam, erdat, aenam, aedat
      FROM zmzct_matmemo
      FOR ALL ENTRIES IN @it_memo
      WHERE werks = @it_memo-werks
        AND matnr = @it_memo-matnr
      INTO CORRESPONDING FIELDS OF TABLE @rt_stored.
  ENDMETHOD.

  METHOD validate.
    DATA lt_seen TYPE ty_t_key.              " 이번 호출에서 먼저 나온 키

    LOOP AT it_memo INTO DATA(ls_memo).
      DATA(lv_row) = sy-tabix.

      IF ls_memo-werks IS INITIAL.
        APPEND new_message( iv_type      = c_msgty-error
                            iv_text      = 'Enter a plant.'(e01)
                            iv_parameter = c_parameter-memo
                            iv_row       = lv_row
                            iv_field     = c_field-werks ) TO rt_return.
      ENDIF.
      IF ls_memo-matnr IS INITIAL.
        APPEND new_message( iv_type      = c_msgty-error
                            iv_text      = 'Enter a material.'(e02)
                            iv_parameter = c_parameter-memo
                            iv_row       = lv_row
                            iv_field     = c_field-matnr ) TO rt_return.
      ENDIF.
      IF ls_memo-werks IS INITIAL OR ls_memo-matnr IS INITIAL.
        CONTINUE.
      ENDIF.

      INSERT VALUE #( werks = ls_memo-werks matnr = ls_memo-matnr ) INTO TABLE lt_seen.
      IF sy-subrc <> 0.
        APPEND new_message( iv_type      = c_msgty-error
                            iv_text      = 'Duplicate entry.'(e04)
                            iv_parameter = c_parameter-memo
                            iv_row       = lv_row
                            iv_field     = c_field-matnr ) TO rt_return.
        CONTINUE.
      ENDIF.

      IF NOT line_exists( it_material[ werks = ls_memo-werks matnr = ls_memo-matnr ] ).
        APPEND new_message( iv_type      = c_msgty-error
                            iv_text      = 'Material does not exist in the plant.'(e03)
                            iv_parameter = c_parameter-memo
                            iv_row       = lv_row
                            iv_field     = c_field-matnr ) TO rt_return.
      ENDIF.

      " 날짜는 새로 넣거나 바꿀 때만 본다. 지난 날짜로 이미 저장된 줄은 그대로 둔다
      DATA(ls_stored) = VALUE #( it_stored[ werks = ls_memo-werks matnr = ls_memo-matnr ] OPTIONAL ).
      IF ls_memo-datbi IS NOT INITIAL AND ls_memo-datbi < sy-datum
         AND ls_memo-datbi <> ls_stored-datbi.
        APPEND new_message( iv_type      = c_msgty-error
                            iv_text      = 'Valid-to date is in the past.'(e05)
                            iv_parameter = c_parameter-memo
                            iv_row       = lv_row
                            iv_field     = c_field-datbi ) TO rt_return.
      ENDIF.
    ENDLOOP.
  ENDMETHOD.

  METHOD write.
    DATA: lt_insert TYPE ty_t_db,
          lt_update TYPE ty_t_db.

    CLEAR: ev_inserted, ev_updated.

    LOOP AT it_memo INTO DATA(ls_memo).
      " 단위는 자재의 기본 단위로 채운다. 점검을 통과했으므로 자재는 반드시 있다
      DATA(ls_db) = VALUE zmzct_matmemo(
                      werks  = ls_memo-werks
                      matnr  = ls_memo-matnr
                      menge  = ls_memo-menge
                      meins  = it_material[ werks = ls_memo-werks matnr = ls_memo-matnr ]-meins
                      datbi  = ls_memo-datbi
                      remark = ls_memo-remark ).

      READ TABLE it_stored INTO DATA(ls_stored)
           WITH TABLE KEY werks = ls_memo-werks matnr = ls_memo-matnr.
      IF sy-subrc <> 0.
        ls_db-ernam = sy-uname.
        ls_db-erdat = sy-datum.
        APPEND ls_db TO lt_insert.

      ELSEIF ls_db-menge <> ls_stored-menge OR ls_db-meins  <> ls_stored-meins
          OR ls_db-datbi <> ls_stored-datbi OR ls_db-remark <> ls_stored-remark.
        " 생성 정보는 저장된 값을 잇는다
        ls_db-ernam = ls_stored-ernam.
        ls_db-erdat = ls_stored-erdat.
        ls_db-aenam = sy-uname.
        ls_db-aedat = sy-datum.
        APPEND ls_db TO lt_update.
      ENDIF.                                 " 달라진 것이 없는 줄은 건드리지 않는다
    ENDLOOP.

    " 반영이 어긋나면 그 사이 남이 바꾼 것이다. 잠금이 있으면 생기지 않는 일이지만 확인한다
    IF lt_insert IS NOT INITIAL.
      INSERT zmzct_matmemo FROM TABLE @lt_insert ACCEPTING DUPLICATE KEYS.
      IF sy-subrc <> 0.
        RETURN.
      ENDIF.
    ENDIF.

    IF lt_update IS NOT INITIAL.
      UPDATE zmzct_matmemo FROM TABLE @lt_update.
      IF sy-subrc <> 0.
        RETURN.
      ENDIF.
    ENDIF.

    ev_inserted = lines( lt_insert ).
    ev_updated  = lines( lt_update ).
    rv_written  = abap_true.
  ENDMETHOD.

  METHOD new_message.
    " 문장이 MESSAGE 에 그대로 들어가고 메시지 변수 하나에도 들어간다.
    " 변수는 50자라서 문장을 50자 안으로 쓴다
    rs_return = VALUE #( type       = iv_type
                         id         = c_msg-id
                         number     = c_msg-number
                         message    = iv_text
                         message_v1 = iv_text
                         parameter  = iv_parameter
                         row        = iv_row
                         field      = iv_field ).
  ENDMETHOD.

  METHOD is_authorized.
    AUTHORITY-CHECK OBJECT 'S_TABU_NAM'
      ID 'ACTVT' FIELD iv_actvt
      ID 'TABLE' FIELD c_table.
    rv_authorized = xsdbool( sy-subrc = 0 ).
  ENDMETHOD.

  METHOD lock.
    CLEAR ev_locked_by.

    " 테이블을 통째로 잠근다. 같은 테이블을 고치는 화면 프로그램과 인수가 같아야
    " 서로를 막는다. 줄 단위로 잠그려면 전용 잠금 오브젝트를 만들어 양쪽을 함께 바꾼다
    CALL FUNCTION 'ENQUEUE_E_TABLE'
      EXPORTING
        mode_rstable   = c_lock-exclusive
        tabname        = c_table
        varkey         = lock_argument( )
        _scope         = c_lock-scope_dialog
      EXCEPTIONS
        foreign_lock   = 1
        system_failure = 2
        OTHERS         = 3.
    IF sy-subrc <> 0.
      ev_locked_by = sy-msgv1.               " 잠근 사용자
      RETURN.
    ENDIF.

    rv_locked = abap_true.
  ENDMETHOD.

  METHOD unlock.
    CALL FUNCTION 'DEQUEUE_E_TABLE'
      EXPORTING
        mode_rstable = c_lock-exclusive
        tabname      = c_table
        varkey       = lock_argument( )
        _scope       = c_lock-scope_dialog.
  ENDMETHOD.

  METHOD end_luw.
    IF iv_commit = abap_true.
      COMMIT WORK.
    ELSE.
      ROLLBACK WORK.
    ENDIF.
  ENDMETHOD.

  METHOD lock_argument.
    rv_varkey = sy-mandt.                    " 이 클라이언트의 줄 전체
  ENDMETHOD.
ENDCLASS.
