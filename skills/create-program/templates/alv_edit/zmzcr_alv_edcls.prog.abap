*&---------------------------------------------------------------------*
*& Include ZMZCR_ALV_EDCLS : 로컬 클래스
*&---------------------------------------------------------------------*
*& lcl_data : 읽기, 입력 점검, 저장, 잠금, 권한. 화면과 메시지를 모른다 (단위 테스트 대상)
*& lcl_view : 화면 0100 의 편집 그리드와 머리글, 그리드 이벤트 처리
*& lcl_app  : 흐름. 조회·변경 전환, 저장, 종료를 차례대로 이끈다
*&---------------------------------------------------------------------*

*----------------------------------------------------------------------*
* lcl_data : 자료
*----------------------------------------------------------------------*
CLASS lcl_data DEFINITION.
  PUBLIC SECTION.
    METHODS:
      constructor
        IMPORTING is_selection TYPE gty_s_selection,

      may_display
        RETURNING VALUE(rv_allowed) TYPE abap_bool,
      may_change
        RETURNING VALUE(rv_allowed) TYPE abap_bool,

      " 선택 조건으로 읽는다. 읽은 내용은 저장할 때 비교할 기준으로 남긴다
      read
        RETURNING VALUE(rt_memo) TYPE gty_t_memo,

      " 자재에서 가져오는 값(내역, 기본 단위)을 채운다
      derive
        CHANGING cs_memo TYPE gty_s_memo,

      " 입력 점검. 고친 한 줄만 넘겨도 되고 전체를 넘겨도 된다.
      " 전체를 넘겨야 화면 안의 키 중복까지 본다
      validate
        IMPORTING it_memo         TYPE gty_t_memo
        RETURNING VALUE(rt_error) TYPE gty_t_error,

      " 읽은 뒤로 달라진 것이 있는가
      has_changes
        IMPORTING it_memo           TYPE gty_t_memo
        RETURNING VALUE(rv_changed) TYPE abap_bool,

      " 읽은 내용과 비교해 추가·변경·삭제를 DB 에 반영하고 관리 필드를 돌려준다.
      " validate 를 통과한 자료를 넘긴다. COMMIT 과 ROLLBACK 은 부른 쪽이 한다
      save
        CHANGING  ct_memo          TYPE gty_t_memo
        RETURNING VALUE(rs_result) TYPE gty_s_save_result,

      " 변경 잠금. 남이 잠갔으면 그 사용자를 돌려준다
      lock
        EXPORTING ev_locked_by     TYPE sy-uname
        RETURNING VALUE(rv_locked) TYPE abap_bool,
      unlock.

  PROTECTED SECTION.
    " 권한 점검은 메서드로 떼어 둔다. 단위 테스트가 재정의해 결과를 정한다
    METHODS is_authorized
      IMPORTING iv_actvt             TYPE activ_auth
      RETURNING VALUE(rv_authorized) TYPE abap_bool.

  PRIVATE SECTION.
    TYPES:
      BEGIN OF ty_s_key,
        werks TYPE zmzct_matmemo-werks,
        matnr TYPE zmzct_matmemo-matnr,
      END OF ty_s_key,
      ty_t_key TYPE SORTED TABLE OF ty_s_key WITH UNIQUE KEY werks matnr,
      ty_t_db  TYPE STANDARD TABLE OF zmzct_matmemo WITH EMPTY KEY.

    DATA:
      ms_selection TYPE gty_s_selection,
      mt_saved     TYPE SORTED TABLE OF gty_s_memo WITH UNIQUE KEY werks matnr,  " DB 에 저장된 상태
      mv_locked    TYPE abap_bool.

    METHODS:
      " 저장된 상태와 비교해 DB 에 반영할 줄을 나눈다
      diff
        IMPORTING it_memo   TYPE gty_t_memo
        EXPORTING et_insert TYPE ty_t_db
                  et_update TYPE ty_t_db
                  et_delete TYPE ty_t_db,
      lock_argument
        RETURNING VALUE(rv_varkey) TYPE rstable-varkey.
ENDCLASS.

*----------------------------------------------------------------------*
* lcl_view : 화면 0100
*----------------------------------------------------------------------*
CLASS lcl_view DEFINITION FINAL.
  PUBLIC SECTION.
    METHODS:
      constructor
        IMPORTING io_data TYPE REF TO lcl_data,

      " 저장된 줄로 화면을 채운다. 화면에는 다음 PBO 의 display 가 반영한다
      set_data
        IMPORTING it_memo TYPE gty_t_memo,
      get_data
        RETURNING VALUE(rt_memo) TYPE gty_t_memo,

      set_change_mode
        IMPORTING iv_change TYPE abap_bool,
      is_change_mode
        RETURNING VALUE(rv_change) TYPE abap_bool,
      is_offline                             " GUI 없이 실행 중인가 (백그라운드 작업)
        RETURNING VALUE(rv_offline) TYPE abap_bool,

      " 입력 중인 값을 그리드에서 받아 점검한다. 오류가 있으면 그리드가 오류 목록을 띄운다
      accept_input
        RETURNING VALUE(rv_valid) TYPE abap_bool,

      set_cursor
        IMPORTING iv_row       TYPE i
                  iv_fieldname TYPE lvc_fname,
      confirm
        IMPORTING iv_question   TYPE csequence
        RETURNING VALUE(rv_yes) TYPE abap_bool,

      " GUI 상태와 제목
      set_status,

      " 처음이면 그리드를 만들고 자료나 모드가 바뀌었으면 맞춘다
      display.

  PRIVATE SECTION.
    DATA:
      mo_data         TYPE REF TO lcl_data,
      mt_disp         TYPE gty_t_disp,       " 그리드가 참조하는 출력 테이블
      mv_refresh      TYPE abap_bool,        " 출력 테이블이 바뀌어 다시 그려야 함
      mv_change       TYPE abap_bool,        " 변경 모드
      mv_header_shown TYPE string,           " 머리글에 지금 보이는 내용
      mo_docking      TYPE REF TO cl_gui_docking_container,
      mo_splitter     TYPE REF TO cl_gui_splitter_container,
      mo_cont_header  TYPE REF TO cl_gui_container,
      mo_cont_grid    TYPE REF TO cl_gui_container,
      mo_header       TYPE REF TO cl_dd_document,
      mo_grid         TYPE REF TO cl_gui_alv_grid.

    METHODS:
      create_containers,
      show_grid,
      build_fieldcat
        RETURNING VALUE(rt_fieldcat) TYPE lvc_t_fcat,
      set_column_text
        IMPORTING iv_text TYPE csequence
        CHANGING  cs_fcat TYPE lvc_s_fcat,
      excluded_functions
        RETURNING VALUE(rt_function) TYPE ui_functions,
      show_header,

      " 고친 줄의 값. 이벤트가 온 시점에는 출력 테이블이 아직 바뀌지 않았다
      changed_row
        IMPORTING io_protocol    TYPE REF TO cl_alv_changed_data_protocol
                  iv_row_id      TYPE i
        RETURNING VALUE(rs_memo) TYPE gty_s_memo,
      report_errors
        IMPORTING io_protocol TYPE REF TO cl_alv_changed_data_protocol
                  iv_row_id   TYPE i
                  is_memo     TYPE gty_s_memo,

      on_data_changed FOR EVENT data_changed OF cl_gui_alv_grid
        IMPORTING er_data_changed.
ENDCLASS.

*----------------------------------------------------------------------*
* lcl_app : 흐름
*----------------------------------------------------------------------*
CLASS lcl_app DEFINITION FINAL.
  PUBLIC SECTION.
    METHODS:
      constructor
        IMPORTING is_selection TYPE gty_s_selection,

      run                                    " START-OF-SELECTION: 읽고 화면을 부른다
        IMPORTING iv_change TYPE abap_bool,
      pbo_status,                            " 화면 0100 PBO
      pbo_display,                           " 화면 0100 PBO
      pai_exit                               " 화면 0100 PAI: 종료 기능 (기능 유형 E)
        CHANGING cv_okcode TYPE sy-ucomm,
      pai_user_command                       " 화면 0100 PAI: 그 밖의 기능
        CHANGING cv_okcode TYPE sy-ucomm.

  PRIVATE SECTION.
    DATA:
      mo_data TYPE REF TO lcl_data,
      mo_view TYPE REF TO lcl_view.

    METHODS:
      load,                                  " 다시 읽어 화면 객체에 넘긴다
      enter_change_mode,                     " 권한을 보고 잠근 뒤 변경 모드로
      leave_change_mode,                     " 잠금을 풀고 조회 모드로
      toggle_mode,
      refresh,
      save,
      " 저장하지 않은 변경이 있으면 버려도 되는지 묻는다
      may_discard
        RETURNING VALUE(rv_discard) TYPE abap_bool.
ENDCLASS.

*----------------------------------------------------------------------*
* lcl_data 구현
*----------------------------------------------------------------------*
CLASS lcl_data IMPLEMENTATION.
  METHOD constructor.
    ms_selection = is_selection.
  ENDMETHOD.

  METHOD may_display.
    rv_allowed = is_authorized( gc_actvt-display ).
  ENDMETHOD.

  METHOD may_change.
    rv_allowed = is_authorized( gc_actvt-change ).
  ENDMETHOD.

  METHOD read.
    SELECT m~werks, m~matnr, t~maktx, m~menge, m~meins, m~datbi, m~remark,
           m~ernam, m~erdat, m~aenam, m~aedat
      FROM zmzct_matmemo AS m
             LEFT OUTER JOIN makt AS t ON t~matnr = m~matnr
                                      AND t~spras = @sy-langu
      WHERE m~werks IN @ms_selection-werks
        AND m~matnr IN @ms_selection-matnr
      ORDER BY m~werks, m~matnr
      INTO CORRESPONDING FIELDS OF TABLE @rt_memo.

    mt_saved = rt_memo.
  ENDMETHOD.

  METHOD derive.
    " 자재가 없으면 두 값은 빈 채로 남는다
    CLEAR: cs_memo-maktx, cs_memo-meins.

    IF cs_memo-matnr IS INITIAL.
      RETURN.
    ENDIF.

    SELECT SINGLE a~meins, t~maktx
      FROM mara AS a
             LEFT OUTER JOIN makt AS t ON t~matnr = a~matnr
                                      AND t~spras = @sy-langu
      WHERE a~matnr = @cs_memo-matnr
      INTO ( @cs_memo-meins, @cs_memo-maktx ).            "#EC CI_SUBRC
  ENDMETHOD.

  METHOD validate.
    DATA: lt_in_plant TYPE ty_t_key,         " 플랜트에 있는 자재
          lt_stored   TYPE ty_t_key,         " DB 에 이미 있는 키
          lt_seen     TYPE ty_t_key.         " 이번 점검에서 먼저 나온 키

    IF it_memo IS INITIAL.
      RETURN.
    ENDIF.

    " 줄마다 읽지 않고 한 번에 읽는다
    SELECT werks, matnr
      FROM marc
      FOR ALL ENTRIES IN @it_memo
      WHERE werks = @it_memo-werks
        AND matnr = @it_memo-matnr
      INTO TABLE @lt_in_plant.

    SELECT werks, matnr
      FROM zmzct_matmemo
      FOR ALL ENTRIES IN @it_memo
      WHERE werks = @it_memo-werks
        AND matnr = @it_memo-matnr
      INTO TABLE @lt_stored.

    LOOP AT it_memo INTO DATA(ls_memo).
      DATA(lv_row) = sy-tabix.
      DATA(ls_saved) = VALUE #( mt_saved[ werks = ls_memo-werks matnr = ls_memo-matnr ] OPTIONAL ).
      DATA(lv_is_saved) = xsdbool( ls_saved-werks IS NOT INITIAL ).

      IF ls_memo-werks IS INITIAL.
        APPEND VALUE #( row = lv_row fieldname = gc_field-werks required = abap_true
                        text = 'Enter a plant.'(e01) ) TO rt_error.
      ENDIF.
      IF ls_memo-matnr IS INITIAL.
        APPEND VALUE #( row = lv_row fieldname = gc_field-matnr required = abap_true
                        text = 'Enter a material.'(e02) ) TO rt_error.
      ENDIF.

      IF ls_memo-werks IS NOT INITIAL AND ls_memo-matnr IS NOT INITIAL.
        INSERT VALUE #( werks = ls_memo-werks matnr = ls_memo-matnr ) INTO TABLE lt_seen.
        IF sy-subrc <> 0.
          APPEND VALUE #( row = lv_row fieldname = gc_field-matnr
                          text = 'Duplicate entry.'(e05) ) TO rt_error.

        ELSEIF lv_is_saved = abap_false.     " 키는 새 줄만 점검한다. 저장된 줄은 키를 바꿀 수 없다
          IF NOT line_exists( lt_in_plant[ werks = ls_memo-werks matnr = ls_memo-matnr ] ).
            APPEND VALUE #( row = lv_row fieldname = gc_field-matnr
                            text = 'Material does not exist in the plant.'(e03) ) TO rt_error.
          ELSEIF line_exists( lt_stored[ werks = ls_memo-werks matnr = ls_memo-matnr ] ).
            " 선택 조건 밖에 이미 저장된 키다
            APPEND VALUE #( row = lv_row fieldname = gc_field-matnr
                            text = 'Entry already exists.'(e04) ) TO rt_error.
          ENDIF.
        ENDIF.
      ENDIF.

      " 날짜는 새로 넣었거나 바꾼 줄만 본다. 지난 날짜로 이미 저장된 줄은 그대로 둔다
      IF ls_memo-datbi IS NOT INITIAL AND ls_memo-datbi < sy-datum
         AND ls_memo-datbi <> ls_saved-datbi.
        APPEND VALUE #( row = lv_row fieldname = gc_field-datbi
                        text = 'Valid-to date is in the past.'(e06) ) TO rt_error.
      ENDIF.
    ENDLOOP.
  ENDMETHOD.

  METHOD has_changes.
    diff( EXPORTING it_memo   = it_memo
          IMPORTING et_insert = DATA(lt_insert)
                    et_update = DATA(lt_update)
                    et_delete = DATA(lt_delete) ).

    rv_changed = xsdbool( lt_insert IS NOT INITIAL
                       OR lt_update IS NOT INITIAL
                       OR lt_delete IS NOT INITIAL ).
  ENDMETHOD.

  METHOD diff.
    CLEAR: et_insert, et_update, et_delete.

    DATA(lt_gone) = mt_saved.                " 화면에 남지 않은 줄이 삭제 대상이다

    LOOP AT it_memo INTO DATA(ls_memo).
      READ TABLE mt_saved INTO DATA(ls_saved)
           WITH TABLE KEY werks = ls_memo-werks matnr = ls_memo-matnr.
      IF sy-subrc <> 0.
        APPEND CORRESPONDING #( ls_memo ) TO et_insert.
        CONTINUE.
      ENDIF.

      DELETE TABLE lt_gone WITH TABLE KEY werks = ls_memo-werks matnr = ls_memo-matnr.

      IF ls_memo-menge  <> ls_saved-menge OR ls_memo-meins  <> ls_saved-meins
      OR ls_memo-datbi  <> ls_saved-datbi OR ls_memo-remark <> ls_saved-remark.
        " 관리 필드는 화면의 값이 아니라 저장된 값을 잇는다
        DATA(ls_update) = CORRESPONDING zmzct_matmemo( ls_memo ).
        ls_update-ernam = ls_saved-ernam.
        ls_update-erdat = ls_saved-erdat.
        APPEND ls_update TO et_update.
      ENDIF.
    ENDLOOP.

    et_delete = CORRESPONDING #( lt_gone ).
  ENDMETHOD.

  METHOD save.
    DATA lt_written TYPE SORTED TABLE OF zmzct_matmemo WITH UNIQUE KEY werks matnr.

    diff( EXPORTING it_memo   = ct_memo
          IMPORTING et_insert = DATA(lt_insert)
                    et_update = DATA(lt_update)
                    et_delete = DATA(lt_delete) ).

    " 건수가 맞지 않으면 그 사이 남이 바꾼 것이다. 잠금이 있으면 생기지 않는 일이지만 확인한다
    IF lt_delete IS NOT INITIAL.
      DELETE zmzct_matmemo FROM TABLE @lt_delete.
      IF sy-dbcnt <> lines( lt_delete ).
        rs_result-failed = abap_true.
        RETURN.
      ENDIF.
    ENDIF.

    IF lt_insert IS NOT INITIAL.
      LOOP AT lt_insert ASSIGNING FIELD-SYMBOL(<ls_insert>).
        <ls_insert>-ernam = sy-uname.
        <ls_insert>-erdat = sy-datum.
      ENDLOOP.

      INSERT zmzct_matmemo FROM TABLE @lt_insert ACCEPTING DUPLICATE KEYS.
      IF sy-subrc <> 0.
        rs_result-failed = abap_true.
        RETURN.
      ENDIF.
    ENDIF.

    IF lt_update IS NOT INITIAL.
      LOOP AT lt_update ASSIGNING FIELD-SYMBOL(<ls_update>).
        <ls_update>-aenam = sy-uname.
        <ls_update>-aedat = sy-datum.
      ENDLOOP.

      UPDATE zmzct_matmemo FROM TABLE @lt_update.
      IF sy-subrc <> 0.
        rs_result-failed = abap_true.
        RETURN.
      ENDIF.
    ENDIF.

    rs_result-inserted = lines( lt_insert ).
    rs_result-updated  = lines( lt_update ).
    rs_result-deleted  = lines( lt_delete ).

    " 화면의 줄에 관리 필드를 돌려주고 지금 상태를 새 기준으로 삼는다
    INSERT LINES OF lt_insert INTO TABLE lt_written.
    INSERT LINES OF lt_update INTO TABLE lt_written.

    LOOP AT ct_memo ASSIGNING FIELD-SYMBOL(<ls_memo>).
      READ TABLE lt_written INTO DATA(ls_written)
           WITH TABLE KEY werks = <ls_memo>-werks matnr = <ls_memo>-matnr.
      IF sy-subrc = 0.
        <ls_memo>-ernam = ls_written-ernam.
        <ls_memo>-erdat = ls_written-erdat.
        <ls_memo>-aenam = ls_written-aenam.
        <ls_memo>-aedat = ls_written-aedat.
      ENDIF.
    ENDLOOP.

    mt_saved = ct_memo.
  ENDMETHOD.

  METHOD lock.
    CLEAR ev_locked_by.

    IF mv_locked = abap_false.
      " 테이블을 통째로 잠근다. 줄 단위로 잠그려면 전용 잠금 오브젝트를 만들어 바꾼다
      CALL FUNCTION 'ENQUEUE_E_TABLE'
        EXPORTING
          mode_rstable   = gc_lock-exclusive
          tabname        = gc_table
          varkey         = lock_argument( )
          _scope         = gc_lock-scope_dialog
        EXCEPTIONS
          foreign_lock   = 1
          system_failure = 2
          OTHERS         = 3.
      IF sy-subrc <> 0.
        ev_locked_by = sy-msgv1.             " 잠근 사용자
        RETURN.
      ENDIF.

      mv_locked = abap_true.
    ENDIF.

    rv_locked = abap_true.
  ENDMETHOD.

  METHOD unlock.
    IF mv_locked = abap_false.
      RETURN.
    ENDIF.

    CALL FUNCTION 'DEQUEUE_E_TABLE'
      EXPORTING
        mode_rstable = gc_lock-exclusive
        tabname      = gc_table
        varkey       = lock_argument( )
        _scope       = gc_lock-scope_dialog.

    CLEAR mv_locked.
  ENDMETHOD.

  METHOD lock_argument.
    rv_varkey = sy-mandt.                    " 이 클라이언트의 줄 전체
  ENDMETHOD.

  METHOD is_authorized.
    AUTHORITY-CHECK OBJECT 'S_TABU_NAM'
      ID 'ACTVT' FIELD iv_actvt
      ID 'TABLE' FIELD gc_table.
    rv_authorized = xsdbool( sy-subrc = 0 ).
  ENDMETHOD.
ENDCLASS.

*----------------------------------------------------------------------*
* lcl_view 구현
*----------------------------------------------------------------------*
CLASS lcl_view IMPLEMENTATION.
  METHOD constructor.
    mo_data = io_data.
  ENDMETHOD.

  METHOD set_data.
    " 저장된 줄은 키를 바꿀 수 없으므로 키 칸을 잠그는 스타일을 줄마다 넣는다.
    " 사용자가 추가한 줄은 스타일이 비어 있어 필드 카탈로그대로 키도 입력할 수 있다
    DATA(lt_key_locked) = VALUE lvc_t_styl(
      ( fieldname = gc_field-matnr style = cl_gui_alv_grid=>mc_style_disabled )
      ( fieldname = gc_field-werks style = cl_gui_alv_grid=>mc_style_disabled ) ).

    CLEAR mt_disp.
    LOOP AT it_memo INTO DATA(ls_memo).
      APPEND CORRESPONDING #( ls_memo ) TO mt_disp ASSIGNING FIELD-SYMBOL(<ls_disp>).
      <ls_disp>-celltab = lt_key_locked.
    ENDLOOP.

    mv_refresh = abap_true.
  ENDMETHOD.

  METHOD get_data.
    rt_memo = CORRESPONDING #( mt_disp ).
  ENDMETHOD.

  METHOD set_change_mode.
    mv_change = iv_change.                   " 그리드에는 다음 PBO 의 display 가 반영한다
  ENDMETHOD.

  METHOD is_change_mode.
    rv_change = mv_change.
  ENDMETHOD.

  METHOD is_offline.
    rv_offline = xsdbool( cl_gui_alv_grid=>offline( ) IS NOT INITIAL ).
  ENDMETHOD.

  METHOD accept_input.
    rv_valid = abap_true.

    IF mo_grid IS BOUND AND mv_change = abap_true.
      mo_grid->check_changed_data( IMPORTING e_valid = rv_valid ).
    ENDIF.
  ENDMETHOD.

  METHOD set_cursor.
    mo_grid->set_current_cell_via_id( is_row_id    = VALUE #( index = iv_row )
                                      is_column_id = VALUE #( fieldname = iv_fieldname ) ).
    " 포커스를 옮기지 못해도 처리는 이어 간다
    cl_gui_control=>set_focus( EXPORTING  control = mo_grid
                               EXCEPTIONS OTHERS  = 1 ).  "#EC CI_SUBRC
  ENDMETHOD.

  METHOD confirm.
    DATA lv_answer TYPE c LENGTH 1.

    CALL FUNCTION 'POPUP_TO_CONFIRM'
      EXPORTING
        titlebar              = 'Confirm'(p01)
        text_question         = iv_question
        display_cancel_button = abap_false
      IMPORTING
        answer                = lv_answer
      EXCEPTIONS
        text_not_found        = 1
        OTHERS                = 2.
    rv_yes = xsdbool( sy-subrc = 0 AND lv_answer = gc_answer_yes ).
  ENDMETHOD.

  METHOD set_status.
    DATA lt_excluded TYPE STANDARD TABLE OF sy-ucomm WITH EMPTY KEY.

    IF mv_change = abap_true.
      SET TITLEBAR gc_titlebar WITH 'Change Material Memo'(t02).
    ELSE.
      lt_excluded = VALUE #( ( gc_fcode-save ) ).         " 조회 모드에서는 저장을 끈다
      SET TITLEBAR gc_titlebar WITH 'Display Material Memo'(t01).
    ENDIF.

    SET PF-STATUS gc_pf_status EXCLUDING lt_excluded.
  ENDMETHOD.

  METHOD display.
    IF mo_grid IS NOT BOUND.
      create_containers( ).
      SET HANDLER on_data_changed FOR mo_grid.
      show_grid( ).
    ELSEIF mv_refresh = abap_true.
      mo_grid->refresh_table_display( is_stable = VALUE #( row = abap_true col = abap_true ) ).
    ENDIF.

    CLEAR mv_refresh.

    " GUI 없이 실행하면(백그라운드 작업) 그리드가 결과를 목록으로 내보낸다.
    " 띄울 화면이 없으므로 여기서 화면을 끝낸다
    IF is_offline( ) = abap_true.
      LEAVE TO SCREEN 0.
    ENDIF.

    " 입력 가능 여부를 모드에 맞춘다
    DATA(lv_ready) = COND i( WHEN mv_change = abap_true THEN 1 ELSE 0 ).
    IF mo_grid->is_ready_for_input( ) <> lv_ready.
      mo_grid->set_ready_for_input( lv_ready ).
    ENDIF.

    show_header( ).
  ENDMETHOD.

  METHOD create_containers.
    " 도킹 컨테이너를 머리글과 그리드 두 칸으로 나눈다.
    " GUI 없이 실행할 때는 컨테이너를 만들 수 없다(CNTL_ERROR 덤프).
    " 부모 없이 만든 그리드는 결과를 목록으로 내보낸다
    DATA(lv_repid) = sy-repid.

    IF is_offline( ) = abap_false.
      mo_docking = NEW #( repid     = lv_repid
                          dynnr     = gc_dynnr_main
                          side      = cl_gui_docking_container=>dock_at_left
                          extension = gc_dock_extension ).

      mo_splitter = NEW #( parent  = mo_docking
                           rows    = 2
                           columns = 1 ).
      mo_splitter->set_row_height( id = 1 height = gc_header_height ).

      mo_cont_header = mo_splitter->get_container( row = 1 column = 1 ).
      mo_cont_grid   = mo_splitter->get_container( row = 2 column = 1 ).
    ENDIF.

    mo_grid = NEW #( i_parent = mo_cont_grid ).
  ENDMETHOD.

  METHOD show_grid.
    " 열 너비는 내용에 맞춘다. 'X' 는 처음 한 번만 맞춰서 저장한 뒤 채워지는 값이나
    " 모드를 바꾼 뒤의 칸이 잘린다. 'A' 는 새로 고칠 때마다 다시 맞춘다
    DATA(ls_layout) = VALUE lvc_s_layo( sel_mode   = gc_sel_mode
                                        cwidth_opt = gc_cwidth_always
                                        zebra      = abap_true
                                        stylefname = gc_stylefname ).
    DATA(ls_variant) = VALUE disvariant( report = sy-repid ).
    DATA(lt_exclude) = excluded_functions( ).
    DATA(lt_fieldcat) = build_fieldcat( ).

    mo_grid->set_table_for_first_display(
      EXPORTING
        is_layout            = ls_layout
        is_variant           = ls_variant
        i_save               = gc_variant_save
        it_toolbar_excluding = lt_exclude
      CHANGING
        it_outtab            = mt_disp
        it_fieldcatalog      = lt_fieldcat
      EXCEPTIONS
        OTHERS               = 1 ).
    IF sy-subrc <> 0.
      MESSAGE ID sy-msgid TYPE 'A' NUMBER sy-msgno
              WITH sy-msgv1 sy-msgv2 sy-msgv3 sy-msgv4.
    ENDIF.

    " 칸을 벗어날 때마다 data_changed 이벤트가 오게 한다. 등록하지 않으면 Enter 나
    " 저장을 누를 때까지 점검이 미뤄진다
    mo_grid->register_edit_event(
      EXPORTING  i_event_id = cl_gui_alv_grid=>mc_evt_modified
      EXCEPTIONS OTHERS     = 1 ).
    IF sy-subrc <> 0.
      MESSAGE ID sy-msgid TYPE 'A' NUMBER sy-msgno
              WITH sy-msgv1 sy-msgv2 sy-msgv3 sy-msgv4.
    ENDIF.
  ENDMETHOD.

  METHOD build_fieldcat.
    " 셀 스타일 필드를 뺀 타입으로 기본값을 만든다. 열 제목과 길이는 데이터 엘리먼트에서
    " 오므로 여기서는 달라지는 열만 손본다
    DATA lt_flat TYPE gty_t_memo.

    TRY.
        cl_salv_table=>factory( IMPORTING r_salv_table = DATA(lo_salv)
                                CHANGING  t_table      = lt_flat ).
        rt_fieldcat = cl_salv_controller_metadata=>get_lvc_fieldcatalog(
                        r_columns      = lo_salv->get_columns( )
                        r_aggregations = lo_salv->get_aggregations( ) ).
      CATCH cx_salv_error INTO DATA(lx_salv).
        DATA(lv_error) = lx_salv->get_text( ).
        MESSAGE lv_error TYPE 'A'.
    ENDTRY.

    LOOP AT rt_fieldcat ASSIGNING FIELD-SYMBOL(<ls_fcat>).
      CASE <ls_fcat>-fieldname.
        WHEN gc_field-werks OR gc_field-matnr.
          <ls_fcat>-key  = abap_true.
          <ls_fcat>-edit = abap_true.        " 새 줄에서만 입력된다. 저장된 줄은 스타일로 잠근다
        WHEN gc_field-menge.
          <ls_fcat>-edit       = abap_true.
          <ls_fcat>-qfieldname = gc_field-meins.   " 수량은 단위 필드를 지정해야 소수 자리가 맞는다
        WHEN gc_field-datbi.
          <ls_fcat>-edit = abap_true.
        WHEN gc_field-remark.
          <ls_fcat>-edit = abap_true.
          set_column_text( EXPORTING iv_text = 'Remark'(f01)
                           CHANGING  cs_fcat = <ls_fcat> ).
      ENDCASE.

      " 열 제목은 중간 길이 필드 레이블로 고정한다. 비워 두면 그리드가 열 너비에 맞는
      " 레이블을 고르는데 내용이 없는 열에서는 'to', 'By' 같은 짧은 것이 뽑힌다.
      " 제목이 고정이면 비어 있는 입력 열도 제목 너비만큼은 남는다
      IF <ls_fcat>-coltext IS INITIAL.
        <ls_fcat>-coltext = <ls_fcat>-scrtext_m.
      ENDIF.

      " 입력하는 열은 테이블 필드를 가리키게 한다. 입력 도움말(F4), 변환 루틴,
      " 소문자 허용 여부를 그리드가 딕셔너리에서 가져온다
      IF <ls_fcat>-edit = abap_true.
        <ls_fcat>-ref_table = gc_table.
        <ls_fcat>-ref_field = <ls_fcat>-fieldname.
      ENDIF.
    ENDLOOP.
  ENDMETHOD.

  METHOD set_column_text.
    " 열 제목을 데이터 엘리먼트와 다르게 쓸 때
    cs_fcat-coltext   = iv_text.
    cs_fcat-scrtext_s = iv_text.
    cs_fcat-scrtext_m = iv_text.
    cs_fcat-scrtext_l = iv_text.
    cs_fcat-reptext   = iv_text.
  ENDMETHOD.

  METHOD excluded_functions.
    " 그리드의 줄 편집 기능은 줄 추가와 줄 삭제만 남긴다. 복사·붙여넣기·끼워넣기는
    " 키가 잠긴 줄을 그대로 복제해 고칠 수 없는 키 중복을 만든다
    rt_function = VALUE #( ( cl_gui_alv_grid=>mc_fc_loc_copy )
                           ( cl_gui_alv_grid=>mc_fc_loc_copy_row )
                           ( cl_gui_alv_grid=>mc_fc_loc_cut )
                           ( cl_gui_alv_grid=>mc_fc_loc_paste )
                           ( cl_gui_alv_grid=>mc_fc_loc_paste_new_row )
                           ( cl_gui_alv_grid=>mc_fc_loc_insert_row )
                           ( cl_gui_alv_grid=>mc_fc_loc_move_row )
                           ( cl_gui_alv_grid=>mc_fc_loc_undo )
                           ( cl_gui_alv_grid=>mc_fc_graph )
                           ( cl_gui_alv_grid=>mc_fc_info ) ).
  ENDMETHOD.

  METHOD show_header.
    " 그리드 위 머리글 (모드와 건수). 내용이 달라졌을 때만 다시 그린다
    DATA lv_text TYPE sdydo_text_element.

    IF mo_cont_header IS NOT BOUND.          " GUI 없이 실행 중이면 머리글 칸이 없다
      RETURN.
    ENDIF.

    DATA(lv_mode)  = COND string( WHEN mv_change = abap_true THEN 'Change'(h02)
                                                             ELSE 'Display'(h03) ).
    DATA(lv_count) = |{ lines( mt_disp ) NUMBER = USER }|.

    IF mv_header_shown = |{ lv_mode }/{ lv_count }|.
      RETURN.
    ENDIF.
    mv_header_shown = |{ lv_mode }/{ lv_count }|.

    IF mo_header IS BOUND.
      mo_header->initialize_document( ).
    ELSE.
      mo_header = NEW #( ).
    ENDIF.

    lv_text = 'Mode'(h04).
    mo_header->add_text( text = lv_text sap_emphasis = cl_dd_document=>strong ).
    mo_header->add_gap( width = 2 ).
    lv_text = lv_mode.
    mo_header->add_text( text = lv_text ).
    mo_header->add_gap( width = 6 ).

    lv_text = 'Records'(h01).
    mo_header->add_text( text = lv_text sap_emphasis = cl_dd_document=>strong ).
    mo_header->add_gap( width = 2 ).
    lv_text = lv_count.
    mo_header->add_text( text = lv_text ).

    mo_header->merge_document( ).
    mo_header->display_document( reuse_control = abap_true
                                 parent        = mo_cont_header ).
  ENDMETHOD.

  METHOD on_data_changed.
    " 고친 칸이 있는 줄마다 한 번씩 처리한다. 아래에서 프로토콜의 칸 목록이 바뀌므로
    " 줄 번호를 먼저 따로 모은다
    DATA lt_row_id TYPE SORTED TABLE OF i WITH UNIQUE KEY table_line.

    LOOP AT er_data_changed->mt_good_cells INTO DATA(ls_cell).
      INSERT ls_cell-row_id INTO TABLE lt_row_id.
    ENDLOOP.

    LOOP AT lt_row_id INTO DATA(lv_row_id).
      DATA(ls_memo) = changed_row( io_protocol = er_data_changed
                                   iv_row_id   = lv_row_id ).

      " 자재를 고쳤으면 자재에서 오는 값을 다시 채운다
      IF line_exists( er_data_changed->mt_good_cells[ row_id    = lv_row_id
                                                      fieldname = gc_field-matnr ] ).
        mo_data->derive( CHANGING cs_memo = ls_memo ).
        er_data_changed->modify_cell( i_row_id    = lv_row_id
                                      i_fieldname = gc_field-maktx
                                      i_value     = ls_memo-maktx ).
        er_data_changed->modify_cell( i_row_id    = lv_row_id
                                      i_fieldname = gc_field-meins
                                      i_value     = ls_memo-meins ).
      ENDIF.

      report_errors( io_protocol = er_data_changed
                     iv_row_id   = lv_row_id
                     is_memo     = ls_memo ).
    ENDLOOP.
  ENDMETHOD.

  METHOD changed_row.
    " 프로토콜은 고친 줄을 새 값이 든 채로 따로 들고 있다. 줄 타입은 출력 테이블과 같고
    " 고친 칸의 TABIX 가 그 안의 줄 번호다
    FIELD-SYMBOLS <lt_changed> TYPE gty_t_disp.

    ASSIGN io_protocol->mp_mod_rows->* TO <lt_changed>.
    DATA(lv_tabix) = io_protocol->mt_mod_cells[ row_id = iv_row_id ]-tabix.
    rs_memo = CORRESPONDING #( <lt_changed>[ lv_tabix ] ).
  ENDMETHOD.

  METHOD report_errors.
    LOOP AT mo_data->validate( VALUE #( ( is_memo ) ) ) INTO DATA(ls_error).
      " 필수 값이 비었다는 오류는 지금 알리지 않는다. 줄을 채우는 중일 수 있고
      " 저장할 때 전체를 점검한다
      IF ls_error-required = abap_true.
        CONTINUE.
      ENDIF.

      io_protocol->add_protocol_entry( i_msgid     = gc_msg-id
                                       i_msgty     = gc_msg-error
                                       i_msgno     = gc_msg-number
                                       i_msgv1     = ls_error-text
                                       i_fieldname = ls_error-fieldname
                                       i_row_id    = iv_row_id ).
    ENDLOOP.
  ENDMETHOD.
ENDCLASS.

*----------------------------------------------------------------------*
* lcl_app 구현
*----------------------------------------------------------------------*
CLASS lcl_app IMPLEMENTATION.
  METHOD constructor.
    mo_data = NEW #( is_selection ).
    mo_view = NEW #( mo_data ).
  ENDMETHOD.

  METHOD run.
    IF mo_data->may_display( ) = abap_false.
      MESSAGE 'No authorization to display the data.'(m01) TYPE 'S' DISPLAY LIKE 'E'.
      RETURN.
    ENDIF.

    " 변경 모드로 열라고 했으면 권한과 잠금을 먼저 확인한다. 안 되면 조회 모드로 연다.
    " GUI 없이 실행할 때는 입력할 수 없으므로 조회로 둔다
    IF iv_change = abap_true AND mo_view->is_offline( ) = abap_false.
      enter_change_mode( ).
    ENDIF.

    " 자료가 없어도 화면을 연다. 변경 모드에서 줄을 추가할 수 있어야 한다
    load( ).
    CALL SCREEN gc_dynnr_main.

    mo_data->unlock( ).
  ENDMETHOD.

  METHOD load.
    mo_view->set_data( mo_data->read( ) ).
  ENDMETHOD.

  METHOD enter_change_mode.
    DATA lv_user TYPE sy-uname.

    IF mo_data->may_change( ) = abap_false.
      MESSAGE 'No authorization to change the data.'(m02) TYPE 'S' DISPLAY LIKE 'E'.
      RETURN.
    ENDIF.

    IF mo_data->lock( IMPORTING ev_locked_by = lv_user ) = abap_false.
      DATA(lv_message) = replace( val  = 'The data is locked by &1.'(m03)
                                  sub  = '&1'
                                  with = lv_user ).
      MESSAGE lv_message TYPE 'S' DISPLAY LIKE 'E'.
      RETURN.
    ENDIF.

    mo_view->set_change_mode( abap_true ).
  ENDMETHOD.

  METHOD leave_change_mode.
    mo_data->unlock( ).
    mo_view->set_change_mode( abap_false ).
  ENDMETHOD.

  METHOD toggle_mode.
    IF mo_view->is_change_mode( ) = abap_true.
      IF may_discard( ) = abap_false.
        RETURN.
      ENDIF.
      leave_change_mode( ).
    ELSE.
      enter_change_mode( ).
    ENDIF.

    " 모드가 바뀌면 다시 읽는다. 잠근 뒤에 읽어야 남이 방금 저장한 내용을 놓치지 않는다
    load( ).
  ENDMETHOD.

  METHOD refresh.
    IF may_discard( ) = abap_true.
      load( ).
    ENDIF.
  ENDMETHOD.

  METHOD save.
    IF mo_view->accept_input( ) = abap_false.
      RETURN.                                " 그리드가 오류 목록을 띄운다
    ENDIF.

    DATA(lt_memo) = mo_view->get_data( ).

    " 칸을 고칠 때의 점검은 고친 줄만 본다. 저장 전에 전체를 한 번 더 점검한다
    DATA(lt_error) = mo_data->validate( lt_memo ).
    IF lt_error IS NOT INITIAL.
      DATA(ls_error) = lt_error[ 1 ].
      mo_view->set_cursor( iv_row       = ls_error-row
                           iv_fieldname = ls_error-fieldname ).
      MESSAGE ls_error-text TYPE 'S' DISPLAY LIKE 'E'.
      RETURN.
    ENDIF.

    IF mo_data->has_changes( lt_memo ) = abap_false.
      MESSAGE 'No changes to save.'(m04) TYPE 'S'.
      RETURN.
    ENDIF.

    DATA(ls_result) = mo_data->save( CHANGING ct_memo = lt_memo ).
    IF ls_result-failed = abap_true.
      ROLLBACK WORK.
      MESSAGE 'Save failed. Nothing was changed.'(m05) TYPE 'S' DISPLAY LIKE 'E'.
      RETURN.
    ENDIF.

    COMMIT WORK.

    " 관리 필드를 화면에 반영하고 새로 저장된 줄의 키를 잠근다
    mo_view->set_data( lt_memo ).

    DATA(lv_message) = replace( val  = 'Saved: &1 added, &2 changed, &3 deleted.'(m06)
                                sub  = '&1'
                                with = |{ ls_result-inserted }| ).
    lv_message = replace( val = lv_message sub = '&2' with = |{ ls_result-updated }| ).
    lv_message = replace( val = lv_message sub = '&3' with = |{ ls_result-deleted }| ).
    MESSAGE lv_message TYPE 'S'.
  ENDMETHOD.

  METHOD may_discard.
    rv_discard = abap_true.

    IF mo_view->is_change_mode( ) = abap_false.
      RETURN.
    ENDIF.

    " 입력 중인 값까지 받아서 비교한다. 점검에 걸린 입력도 저장하지 않은 변경으로 본다
    IF mo_view->accept_input( ) = abap_false
    OR mo_data->has_changes( mo_view->get_data( ) ) = abap_true.
      rv_discard = mo_view->confirm( 'Unsaved changes will be lost. Continue?'(q01) ).
    ENDIF.
  ENDMETHOD.

  METHOD pbo_status.
    mo_view->set_status( ).
  ENDMETHOD.

  METHOD pbo_display.
    mo_view->display( ).
  ENDMETHOD.

  METHOD pai_exit.
    DATA(lv_okcode) = cv_okcode.
    CLEAR cv_okcode.

    IF may_discard( ) = abap_false.
      RETURN.                                " 화면에 남는다
    ENDIF.

    CASE lv_okcode.
      WHEN gc_fcode-exit.
        mo_data->unlock( ).
        LEAVE PROGRAM.
      WHEN gc_fcode-back OR gc_fcode-cancel.
        LEAVE TO SCREEN 0.                   " run 으로 돌아가 잠금을 풀고 선택 화면으로 간다
    ENDCASE.
  ENDMETHOD.

  METHOD pai_user_command.
    DATA(lv_okcode) = cv_okcode.
    CLEAR cv_okcode.

    CASE lv_okcode.
      WHEN gc_fcode-save.
        save( ).
      WHEN gc_fcode-toggle.
        toggle_mode( ).
      WHEN gc_fcode-refresh.
        refresh( ).
    ENDCASE.
  ENDMETHOD.
ENDCLASS.
