*&---------------------------------------------------------------------*
*& Include ZMZCR_ALV_OOCLS : 로컬 클래스
*&---------------------------------------------------------------------*
*& lcl_data : 자료 조회. 화면과 메시지를 모른다 (단위 테스트 대상)
*& lcl_view : 화면 0100 의 ALV 그리드와 머리글, 그리드 이벤트 처리
*& lcl_app  : 흐름. 조회하고 화면을 부르며 PBO/PAI 를 받아 넘긴다
*&---------------------------------------------------------------------*

*----------------------------------------------------------------------*
* lcl_data : 자료 조회
*----------------------------------------------------------------------*
CLASS lcl_data DEFINITION.
  PUBLIC SECTION.
    METHODS:
      constructor
        IMPORTING is_selection TYPE gty_s_selection,

      " 선택 조건으로 읽고 조회 권한이 없는 플랜트의 자료는 뺀다
      read
        EXPORTING ev_plants_excluded TYPE abap_bool
        RETURNING VALUE(rt_disp)     TYPE gty_t_disp,

      " 자재의 단위 환산
      read_units
        IMPORTING iv_matnr       TYPE marc-matnr
        RETURNING VALUE(rt_unit) TYPE gty_t_unit.

  PROTECTED SECTION.
    " 권한 점검은 메서드로 떼어 둔다. 단위 테스트가 재정의해 결과를 정한다
    METHODS is_authorized
      IMPORTING iv_werks             TYPE marc-werks
      RETURNING VALUE(rv_authorized) TYPE abap_bool.

  PRIVATE SECTION.
    DATA ms_selection TYPE gty_s_selection.
ENDCLASS.

*----------------------------------------------------------------------*
* lcl_view : 화면 0100
*----------------------------------------------------------------------*
CLASS lcl_view DEFINITION FINAL.
  PUBLIC SECTION.
    METHODS:
      constructor
        IMPORTING io_data TYPE REF TO lcl_data,

      " 출력할 자료를 바꾼다. 화면에는 다음 PBO 의 display 가 반영한다
      set_data
        IMPORTING it_disp TYPE gty_t_disp,

      " GUI 상태와 제목
      set_status,

      " 처음이면 그리드를 만들고 자료가 바뀌었으면 갱신한다
      display.

  PRIVATE SECTION.
    DATA:
      mo_data        TYPE REF TO lcl_data,
      mt_disp        TYPE gty_t_disp,        " 그리드가 참조하는 출력 테이블
      mv_refresh     TYPE abap_bool,         " 출력 테이블이 바뀌어 다시 그려야 함
      mo_docking     TYPE REF TO cl_gui_docking_container,
      mo_splitter    TYPE REF TO cl_gui_splitter_container,
      mo_cont_header TYPE REF TO cl_gui_container,
      mo_cont_grid   TYPE REF TO cl_gui_container,
      mo_header      TYPE REF TO cl_dd_document,
      mo_grid        TYPE REF TO cl_gui_alv_grid.

    METHODS:
      create_containers,
      set_event_handlers,
      show_grid,
      build_fieldcat
        RETURNING VALUE(rt_fieldcat) TYPE lvc_t_fcat,
      set_column_text
        IMPORTING iv_text TYPE csequence
        CHANGING  cs_fcat TYPE lvc_s_fcat,
      show_header,
      display_material
        IMPORTING is_disp TYPE gty_s_disp,
      show_units
        IMPORTING iv_index TYPE i,

      on_hotspot_click FOR EVENT hotspot_click OF cl_gui_alv_grid
        IMPORTING e_row_id e_column_id es_row_no,
      on_double_click FOR EVENT double_click OF cl_gui_alv_grid
        IMPORTING e_row es_row_no,
      on_toolbar FOR EVENT toolbar OF cl_gui_alv_grid
        IMPORTING e_object,
      on_user_command FOR EVENT user_command OF cl_gui_alv_grid
        IMPORTING e_ucomm.
ENDCLASS.

*----------------------------------------------------------------------*
* lcl_app : 흐름
*----------------------------------------------------------------------*
CLASS lcl_app DEFINITION FINAL.
  PUBLIC SECTION.
    METHODS:
      constructor
        IMPORTING is_selection TYPE gty_s_selection,

      run,                                   " START-OF-SELECTION: 조회하고 화면을 부른다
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

    " 조회해 화면 객체에 넘기고 결과 메시지를 낸다
    METHODS load
      RETURNING VALUE(rv_found) TYPE abap_bool.
ENDCLASS.

*----------------------------------------------------------------------*
* lcl_data 구현
*----------------------------------------------------------------------*
CLASS lcl_data IMPLEMENTATION.
  METHOD constructor.
    ms_selection = is_selection.
  ENDMETHOD.

  METHOD read.
    DATA: lt_lvorm  TYPE RANGE OF marc-lvorm,
          lt_denied TYPE RANGE OF marc-werks.

    CLEAR ev_plants_excluded.

    " 체크박스 조건은 RANGE 로 바꿔 WHERE 절에서 거른다 (읽어 온 뒤에 지우지 않는다)
    IF ms_selection-no_deleted = abap_true.
      lt_lvorm = VALUE #( ( sign = 'I' option = 'EQ' low = space ) ).
    ENDIF.

    " 필요한 필드만, 조인으로 한 번에 읽는다. 정렬은 ORDER BY 로 명시한다.
    " T001W 는 버퍼 테이블이지만 건수가 많은 MARC 와 묶어 DB 에서 한 번에 읽는 편이 낫다
    SELECT c~werks, w~name1 AS werks_name, c~matnr, t~maktx,
           a~mtart, a~matkl, c~dismm, c~dispo, c~ekgrp,
           c~eisbe, c~minbe, a~meins, c~plifz
      FROM marc AS c
             INNER JOIN mara  AS a ON a~matnr = c~matnr
             INNER JOIN t001w AS w ON w~werks = c~werks
             LEFT OUTER JOIN makt AS t ON t~matnr = c~matnr
                                      AND t~spras = @sy-langu
      WHERE c~werks IN @ms_selection-werks
        AND c~matnr IN @ms_selection-matnr
        AND a~mtart IN @ms_selection-mtart
        AND c~dismm IN @ms_selection-dismm
        AND c~lvorm IN @lt_lvorm
      ORDER BY c~werks, c~matnr
      INTO CORRESPONDING FIELDS OF TABLE @rt_disp.        "#EC CI_BUFFJOIN

    " 권한은 플랜트마다 한 번씩만 점검한다
    LOOP AT rt_disp INTO DATA(ls_disp)
         GROUP BY ls_disp-werks WITHOUT MEMBERS INTO DATA(lv_werks).
      IF is_authorized( lv_werks ) = abap_false.
        APPEND VALUE #( sign = 'I' option = 'EQ' low = lv_werks ) TO lt_denied.
      ENDIF.
    ENDLOOP.

    IF lt_denied IS NOT INITIAL.
      DELETE rt_disp WHERE werks IN lt_denied.
      ev_plants_excluded = abap_true.
    ENDIF.
  ENDMETHOD.

  METHOD read_units.
    SELECT meinh, umrez, umren, ean11
      FROM marm
      WHERE matnr = @iv_matnr
      ORDER BY meinh
      INTO TABLE @rt_unit.
  ENDMETHOD.

  METHOD is_authorized.
    AUTHORITY-CHECK OBJECT 'M_MATE_WRK'
      ID 'ACTVT' FIELD gc_actvt_display
      ID 'WERKS' FIELD iv_werks.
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
    mt_disp    = it_disp.
    mv_refresh = abap_true.
  ENDMETHOD.

  METHOD set_status.
    SET PF-STATUS gc_pf_status.
    SET TITLEBAR gc_titlebar WITH 'Material Plant Data'(t01).
  ENDMETHOD.

  METHOD display.
    IF mo_grid IS NOT BOUND.
      create_containers( ).
      set_event_handlers( ).
      show_grid( ).
      show_header( ).
    ELSEIF mv_refresh = abap_true.
      mo_grid->refresh_table_display( is_stable = VALUE #( row = abap_true col = abap_true ) ).
      show_header( ).
    ENDIF.

    CLEAR mv_refresh.

    " GUI 없이 실행하면(백그라운드 작업) 그리드가 결과를 목록으로 내보낸다.
    " 띄울 화면이 없으므로 여기서 화면을 끝낸다
    IF cl_gui_alv_grid=>offline( ) IS NOT INITIAL.
      LEAVE TO SCREEN 0.
    ENDIF.
  ENDMETHOD.

  METHOD create_containers.
    " 도킹 컨테이너를 머리글과 그리드 두 칸으로 나눈다.
    " GUI 없이 실행할 때는 컨테이너를 만들 수 없다(CNTL_ERROR 덤프).
    " 부모 없이 만든 그리드는 결과를 목록으로 내보낸다
    DATA(lv_repid) = sy-repid.

    IF cl_gui_alv_grid=>offline( ) IS INITIAL.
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

  METHOD set_event_handlers.
    " 첫 표시 전에 등록해야 툴바 이벤트가 온다
    SET HANDLER:
      on_hotspot_click FOR mo_grid,
      on_double_click  FOR mo_grid,
      on_toolbar       FOR mo_grid,
      on_user_command  FOR mo_grid.
  ENDMETHOD.

  METHOD show_grid.
    " 열 너비는 내용에 맞춘다. 'X' 는 처음 한 번만 맞춰서 새로 고친 뒤 더 긴 값이
    " 들어오면 잘린다. 'A' 는 새로 고칠 때마다 다시 맞춘다
    DATA(ls_layout) = VALUE lvc_s_layo( sel_mode   = gc_sel_mode
                                        cwidth_opt = gc_cwidth_always
                                        zebra      = abap_true ).
    DATA(ls_variant) = VALUE disvariant( report = sy-repid ).
    DATA(lt_exclude) = VALUE ui_functions( ( cl_gui_alv_grid=>mc_fc_graph )
                                           ( cl_gui_alv_grid=>mc_fc_info ) ).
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
  ENDMETHOD.

  METHOD build_fieldcat.
    " 출력 테이블의 타입에서 기본값을 만든다. 열 제목과 길이는 데이터 엘리먼트에서
    " 오므로 여기서는 달라지는 열만 손본다
    TRY.
        cl_salv_table=>factory( IMPORTING r_salv_table = DATA(lo_salv)
                                CHANGING  t_table      = mt_disp ).
        rt_fieldcat = cl_salv_controller_metadata=>get_lvc_fieldcatalog(
                        r_columns      = lo_salv->get_columns( )
                        r_aggregations = lo_salv->get_aggregations( ) ).
      CATCH cx_salv_error INTO DATA(lx_salv).
        DATA(lv_error) = lx_salv->get_text( ).
        MESSAGE lv_error TYPE 'A'.
    ENDTRY.

    LOOP AT rt_fieldcat ASSIGNING FIELD-SYMBOL(<ls_fcat>).
      CASE <ls_fcat>-fieldname.
        WHEN 'WERKS'.
          <ls_fcat>-key = abap_true.
        WHEN 'WERKS_NAME'.
          set_column_text( EXPORTING iv_text = 'Plant Name'(f01)
                           CHANGING  cs_fcat = <ls_fcat> ).
        WHEN 'MATNR'.
          <ls_fcat>-key     = abap_true.
          <ls_fcat>-hotspot = abap_true.
        WHEN 'EISBE' OR 'MINBE'.
          <ls_fcat>-qfieldname = 'MEINS'.    " 수량은 단위 필드를 지정해야 소수 자리가 맞는다
      ENDCASE.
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

  METHOD show_header.
    " 그리드 위 머리글 (조회 건수)
    DATA lv_text TYPE sdydo_text_element.

    IF mo_cont_header IS NOT BOUND.          " GUI 없이 실행 중이면 머리글 칸이 없다
      RETURN.
    ENDIF.

    IF mo_header IS BOUND.
      mo_header->initialize_document( ).
    ELSE.
      mo_header = NEW #( ).
    ENDIF.

    lv_text = 'Records'(h01).
    mo_header->add_text( text = lv_text sap_emphasis = cl_dd_document=>strong ).
    mo_header->add_gap( width = 2 ).
    lv_text = |{ lines( mt_disp ) NUMBER = USER }|.
    mo_header->add_text( text = lv_text ).

    mo_header->merge_document( ).
    mo_header->display_document( reuse_control = abap_true
                                 parent        = mo_cont_header ).
  ENDMETHOD.

  METHOD on_hotspot_click.
    " 줄 번호는 es_row_no-row_id (INT4) 로 받는다. e_row_id-index 는 NUMC 다
    IF e_row_id-rowtype IS NOT INITIAL.      " 합계·소계 줄은 제외
      RETURN.
    ENDIF.

    READ TABLE mt_disp INTO DATA(ls_disp) INDEX es_row_no-row_id.
    IF sy-subrc <> 0.
      RETURN.
    ENDIF.

    CASE e_column_id-fieldname.
      WHEN 'MATNR'.
        display_material( ls_disp ).
    ENDCASE.
  ENDMETHOD.

  METHOD on_double_click.
    IF e_row-rowtype IS INITIAL.
      show_units( es_row_no-row_id ).
    ENDIF.
  ENDMETHOD.

  METHOD on_toolbar.
    " 그리드 툴바에 버튼 추가
    APPEND VALUE #( butn_type = cntb_btype_sep ) TO e_object->mt_toolbar.
    APPEND VALUE #( function  = gc_fcode-units
                    icon      = icon_select_detail
                    text      = 'Unit Conversion'(b01)
                    quickinfo = 'Unit conversion of the selected material'(b02) ) TO e_object->mt_toolbar.
  ENDMETHOD.

  METHOD on_user_command.
    " 그리드 툴바 버튼 처리
    CASE e_ucomm.
      WHEN gc_fcode-units.
        mo_grid->get_selected_rows( IMPORTING et_index_rows = DATA(lt_rows) ).
        DELETE lt_rows WHERE rowtype IS NOT INITIAL.     " 합계·소계 줄 제외
        IF lines( lt_rows ) <> 1.
          MESSAGE 'Select one row.'(m04) TYPE 'S' DISPLAY LIKE 'E'.
          RETURN.
        ENDIF.
        DATA(lv_index) = CONV i( lt_rows[ 1 ]-index ).   " index 는 NUMC
        show_units( lv_index ).
    ENDCASE.
  ENDMETHOD.

  METHOD display_material.
    " 표준 트랜잭션으로 이동 (권한 점검 포함).
    " 넘기는 필드가 MARC-MATNR(40자리) 그대로라 자재 번호 길이 확장에 문제없다
    SET PARAMETER ID gc_param-matnr FIELD is_disp-matnr.  "#EC CI_FLDEXT_OK[2215424]
    SET PARAMETER ID gc_param-werks FIELD is_disp-werks.

    TRY.
        CALL TRANSACTION gc_tcode_material WITH AUTHORITY-CHECK AND SKIP FIRST SCREEN.
      CATCH cx_sy_authorization_error.
        MESSAGE 'No authorization to display the material.'(m05) TYPE 'S' DISPLAY LIKE 'E'.
    ENDTRY.
  ENDMETHOD.

  METHOD show_units.
    " 상세 내역을 팝업 ALV 로 표시 (자재의 단위 환산)
    READ TABLE mt_disp INTO DATA(ls_disp) INDEX iv_index.
    IF sy-subrc <> 0.
      RETURN.
    ENDIF.

    DATA(lt_unit) = mo_data->read_units( ls_disp-matnr ).
    IF lt_unit IS INITIAL.
      MESSAGE 'No unit conversion found.'(m06) TYPE 'S' DISPLAY LIKE 'E'.
      RETURN.
    ENDIF.

    " 자재 번호는 WRITE 로 옮겨 변환 루틴(MATN1)을 거친 값을 보여 준다
    DATA lv_matnr TYPE c LENGTH 40.
    WRITE ls_disp-matnr TO lv_matnr.

    TRY.
        cl_salv_table=>factory( IMPORTING r_salv_table = DATA(lo_popup)
                                CHANGING  t_table      = lt_unit ).
        lo_popup->get_functions( )->set_default( ).
        lo_popup->get_columns( )->set_optimize( ).
        lo_popup->get_display_settings( )->set_list_header(
          CONV #( |{ lv_matnr } { ls_disp-maktx }| ) ).
        lo_popup->set_screen_popup( start_column = gc_popup-left
                                    end_column   = gc_popup-right
                                    start_line   = gc_popup-top
                                    end_line     = gc_popup-bottom ).
        lo_popup->display( ).
      CATCH cx_salv_error INTO DATA(lx_salv).
        DATA(lv_error) = lx_salv->get_text( ).
        MESSAGE lv_error TYPE 'S' DISPLAY LIKE 'E'.
    ENDTRY.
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
    IF load( ) = abap_true.
      CALL SCREEN gc_dynnr_main.
    ENDIF.
  ENDMETHOD.

  METHOD load.
    DATA lv_excluded TYPE abap_bool.

    DATA(lt_disp) = mo_data->read( IMPORTING ev_plants_excluded = lv_excluded ).
    mo_view->set_data( lt_disp ).

    IF lv_excluded = abap_true.
      MESSAGE 'Plants without display authorization were excluded.'(m03) TYPE 'I'.
    ENDIF.

    IF lt_disp IS INITIAL.
      MESSAGE 'No data found.'(m01) TYPE 'S' DISPLAY LIKE 'E'.
      RETURN.
    ENDIF.

    DATA(lv_message) = replace( val  = '&1 records selected.'(m02)
                                sub  = '&1'
                                with = |{ lines( lt_disp ) NUMBER = USER }| ).
    MESSAGE lv_message TYPE 'S'.
    rv_found = abap_true.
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

    CASE lv_okcode.
      WHEN gc_fcode-exit.
        LEAVE PROGRAM.
      WHEN gc_fcode-back OR gc_fcode-cancel.
        LEAVE TO SCREEN 0.                   " 선택 화면으로 돌아간다
    ENDCASE.
  ENDMETHOD.

  METHOD pai_user_command.
    DATA(lv_okcode) = cv_okcode.
    CLEAR cv_okcode.

    CASE lv_okcode.
      WHEN gc_fcode-refresh.
        load( ).                             " 화면 갱신은 PBO 의 display 가 한다
    ENDCASE.
  ENDMETHOD.
ENDCLASS.
