*&---------------------------------------------------------------------*
*& Include ZMZCR_ALVF01 : 서브루틴
*&---------------------------------------------------------------------*

*&---------------------------------------------------------------------*
*& Form get_data : 자료 조회
*&---------------------------------------------------------------------*
FORM get_data.
  DATA lt_lvorm TYPE RANGE OF marc-lvorm.

  CLEAR gt_disp.
  gv_refresh = abap_true.

  " 체크박스 조건은 RANGE 로 바꿔 WHERE 절에서 거른다 (읽어 온 뒤에 지우지 않는다)
  IF p_nodel = abap_true.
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
    WHERE c~werks IN @s_werks
      AND c~matnr IN @s_matnr
      AND a~mtart IN @s_mtart
      AND c~dismm IN @s_dismm
      AND c~lvorm IN @lt_lvorm
    ORDER BY c~werks, c~matnr
    INTO CORRESPONDING FIELDS OF TABLE @gt_disp.          "#EC CI_BUFFJOIN

  PERFORM remove_unauthorized.

  IF gt_disp IS INITIAL.
    MESSAGE 'No data found.'(m01) TYPE 'S' DISPLAY LIKE 'E'.
  ELSE.
    DATA(lv_message) = replace( val  = '&1 records selected.'(m02)
                                sub  = '&1'
                                with = |{ lines( gt_disp ) NUMBER = USER }| ).
    MESSAGE lv_message TYPE 'S'.
  ENDIF.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form remove_unauthorized : 조회 권한이 없는 플랜트의 자료 제외
*&---------------------------------------------------------------------*
FORM remove_unauthorized.
  DATA lt_denied TYPE RANGE OF marc-werks.

  LOOP AT gt_disp INTO DATA(ls_disp)
       GROUP BY ls_disp-werks WITHOUT MEMBERS INTO DATA(lv_werks).
    AUTHORITY-CHECK OBJECT 'M_MATE_WRK'
      ID 'ACTVT' FIELD gc_actvt_display
      ID 'WERKS' FIELD lv_werks.
    IF sy-subrc <> 0.
      APPEND VALUE #( sign = 'I' option = 'EQ' low = lv_werks ) TO lt_denied.
    ENDIF.
  ENDLOOP.

  IF lt_denied IS NOT INITIAL.
    DELETE gt_disp WHERE werks IN lt_denied.
    MESSAGE 'Plants without display authorization were excluded.'(m03) TYPE 'I'.
  ENDIF.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form display_data : 결과 화면 호출
*&---------------------------------------------------------------------*
FORM display_data.
  IF gt_disp IS INITIAL.
    RETURN.
  ENDIF.

  CALL SCREEN gc_dynnr_main.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form display_alv : 화면 0100 PBO. 처음이면 만들고, 다시 조회했으면 갱신
*&---------------------------------------------------------------------*
FORM display_alv.
  IF go_grid IS NOT BOUND.
    PERFORM create_containers.
    PERFORM set_event_handlers.
    PERFORM show_grid.
    PERFORM show_header.
  ELSEIF gv_refresh = abap_true.
    go_grid->refresh_table_display( is_stable = VALUE #( row = abap_true col = abap_true ) ).
    PERFORM show_header.
  ENDIF.

  CLEAR gv_refresh.

  " GUI 없이 실행하면(백그라운드 작업) 그리드가 결과를 목록으로 내보낸다.
  " 띄울 화면이 없으므로 여기서 화면을 끝낸다
  IF cl_gui_alv_grid=>offline( ) IS NOT INITIAL.
    LEAVE TO SCREEN 0.
  ENDIF.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form create_containers : 도킹 컨테이너를 머리글과 그리드 두 칸으로 나눔
*&---------------------------------------------------------------------*
FORM create_containers.
  DATA(lv_repid) = sy-repid.

  " GUI 없이 실행할 때는 컨테이너를 만들 수 없다(CNTL_ERROR 덤프).
  " 부모 없이 만든 그리드는 결과를 목록으로 내보낸다
  IF cl_gui_alv_grid=>offline( ) IS INITIAL.
    go_docking = NEW #( repid     = lv_repid
                        dynnr     = gc_dynnr_main
                        side      = cl_gui_docking_container=>dock_at_left
                        extension = gc_dock_extension ).

    go_splitter = NEW #( parent  = go_docking
                         rows    = 2
                         columns = 1 ).
    go_splitter->set_row_height( id = 1 height = gc_header_height ).

    go_cont_header = go_splitter->get_container( row = 1 column = 1 ).
    go_cont_grid   = go_splitter->get_container( row = 2 column = 1 ).
  ENDIF.

  go_grid = NEW #( i_parent = go_cont_grid ).
ENDFORM.

*&---------------------------------------------------------------------*
*& Form set_event_handlers : 이벤트 등록 (첫 표시 전에 해야 툴바 이벤트가 온다)
*&---------------------------------------------------------------------*
FORM set_event_handlers.
  go_event_receiver = NEW #( ).

  SET HANDLER:
    go_event_receiver->on_hotspot_click FOR go_grid,
    go_event_receiver->on_double_click  FOR go_grid,
    go_event_receiver->on_toolbar       FOR go_grid,
    go_event_receiver->on_user_command  FOR go_grid.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form show_grid : 레이아웃과 필드 카탈로그를 정하고 그리드 표시
*&---------------------------------------------------------------------*
FORM show_grid.
  DATA lt_fieldcat TYPE lvc_t_fcat.

  " 열 너비는 내용에 맞춘다. 'X' 는 처음 한 번만 맞춰서 새로 고친 뒤 더 긴 값이
  " 들어오면 잘린다. 'A' 는 새로 고칠 때마다 다시 맞춘다
  DATA(ls_layout) = VALUE lvc_s_layo( sel_mode   = gc_sel_mode
                                      cwidth_opt = gc_cwidth_always
                                      zebra      = abap_true ).
  DATA(ls_variant) = VALUE disvariant( report = sy-repid ).
  DATA(lt_exclude) = VALUE ui_functions( ( cl_gui_alv_grid=>mc_fc_graph )
                                         ( cl_gui_alv_grid=>mc_fc_info ) ).

  PERFORM build_fieldcat CHANGING lt_fieldcat.

  go_grid->set_table_for_first_display(
    EXPORTING
      is_layout            = ls_layout
      is_variant           = ls_variant
      i_save               = gc_variant_save
      it_toolbar_excluding = lt_exclude
    CHANGING
      it_outtab            = gt_disp
      it_fieldcatalog      = lt_fieldcat
    EXCEPTIONS
      OTHERS               = 1 ).
  IF sy-subrc <> 0.
    MESSAGE ID sy-msgid TYPE 'A' NUMBER sy-msgno
            WITH sy-msgv1 sy-msgv2 sy-msgv3 sy-msgv4.
  ENDIF.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form build_fieldcat : 필드 카탈로그
*&---------------------------------------------------------------------*
*& 출력 테이블의 타입에서 기본값을 만든다. 열 제목과 길이는 데이터 엘리먼트에서
*& 오므로, 여기서는 달라지는 열만 손본다.
*&---------------------------------------------------------------------*
FORM build_fieldcat CHANGING pt_fieldcat TYPE lvc_t_fcat.
  TRY.
      cl_salv_table=>factory( IMPORTING r_salv_table = DATA(lo_salv)
                              CHANGING  t_table      = gt_disp ).
      pt_fieldcat = cl_salv_controller_metadata=>get_lvc_fieldcatalog(
                      r_columns      = lo_salv->get_columns( )
                      r_aggregations = lo_salv->get_aggregations( ) ).
    CATCH cx_salv_error INTO DATA(lx_salv).
      DATA(lv_error) = lx_salv->get_text( ).
      MESSAGE lv_error TYPE 'A'.
  ENDTRY.

  LOOP AT pt_fieldcat ASSIGNING FIELD-SYMBOL(<ls_fcat>).
    CASE <ls_fcat>-fieldname.
      WHEN 'WERKS'.
        <ls_fcat>-key = abap_true.
      WHEN 'WERKS_NAME'.
        PERFORM set_column_text USING 'Plant Name'(f01) CHANGING <ls_fcat>.
      WHEN 'MATNR'.
        <ls_fcat>-key     = abap_true.
        <ls_fcat>-hotspot = abap_true.
      WHEN 'EISBE' OR 'MINBE'.
        <ls_fcat>-qfieldname = 'MEINS'.      " 수량은 단위 필드를 지정해야 소수 자리가 맞는다
    ENDCASE.
  ENDLOOP.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form set_column_text : 열 제목을 데이터 엘리먼트와 다르게 쓸 때
*&---------------------------------------------------------------------*
FORM set_column_text USING    pv_text TYPE csequence
                     CHANGING ps_fcat TYPE lvc_s_fcat.
  ps_fcat-coltext   = pv_text.
  ps_fcat-scrtext_s = pv_text.
  ps_fcat-scrtext_m = pv_text.
  ps_fcat-scrtext_l = pv_text.
  ps_fcat-reptext   = pv_text.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form show_header : 그리드 위 머리글 (조회 건수)
*&---------------------------------------------------------------------*
FORM show_header.
  DATA lv_text TYPE sdydo_text_element.

  IF go_cont_header IS NOT BOUND.            " GUI 없이 실행 중이면 머리글 칸이 없다
    RETURN.
  ENDIF.

  IF go_header IS BOUND.
    go_header->initialize_document( ).
  ELSE.
    go_header = NEW #( ).
  ENDIF.

  lv_text = 'Records'(h01).
  go_header->add_text( text = lv_text sap_emphasis = cl_dd_document=>strong ).
  go_header->add_gap( width = 2 ).
  lv_text = |{ lines( gt_disp ) NUMBER = USER }|.
  go_header->add_text( text = lv_text ).

  go_header->merge_document( ).
  go_header->display_document( reuse_control = abap_true
                               parent        = go_cont_header ).
ENDFORM.

*&---------------------------------------------------------------------*
*& Form exit_screen : 종료 기능 (GUI 상태에서 기능 유형 E)
*&---------------------------------------------------------------------*
FORM exit_screen.
  DATA(lv_okcode) = gv_okcode.
  CLEAR gv_okcode.

  CASE lv_okcode.
    WHEN gc_fcode-exit.
      LEAVE PROGRAM.
    WHEN gc_fcode-back OR gc_fcode-cancel.
      LEAVE TO SCREEN 0.                     " 선택 화면으로 돌아간다
  ENDCASE.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form user_command_0100 : GUI 상태의 기능
*&---------------------------------------------------------------------*
FORM user_command_0100.
  DATA(lv_okcode) = gv_okcode.
  CLEAR gv_okcode.

  CASE lv_okcode.
    WHEN gc_fcode-refresh.
      PERFORM get_data.                      " 화면 갱신은 PBO 의 display_alv 가 한다
  ENDCASE.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form add_toolbar_buttons : 그리드 툴바에 버튼 추가
*&---------------------------------------------------------------------*
FORM add_toolbar_buttons USING po_toolbar TYPE REF TO cl_alv_event_toolbar_set.
  APPEND VALUE #( butn_type = cntb_btype_sep ) TO po_toolbar->mt_toolbar.
  APPEND VALUE #( function  = gc_fcode-units
                  icon      = icon_select_detail
                  text      = 'Unit Conversion'(b01)
                  quickinfo = 'Unit conversion of the selected material'(b02) ) TO po_toolbar->mt_toolbar.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form grid_user_command : 그리드 툴바 버튼 처리
*&---------------------------------------------------------------------*
FORM grid_user_command USING pv_ucomm TYPE sy-ucomm.
  CASE pv_ucomm.
    WHEN gc_fcode-units.
      go_grid->get_selected_rows( IMPORTING et_index_rows = DATA(lt_rows) ).
      DELETE lt_rows WHERE rowtype IS NOT INITIAL.   " 합계·소계 줄 제외
      IF lines( lt_rows ) <> 1.
        MESSAGE 'Select one row.'(m04) TYPE 'S' DISPLAY LIKE 'E'.
        RETURN.
      ENDIF.
      DATA(lv_index) = CONV i( lt_rows[ 1 ]-index ).   " index 는 NUMC
      PERFORM show_units USING lv_index.
  ENDCASE.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form hotspot_click : 밑줄 친 칸을 눌렀을 때
*&---------------------------------------------------------------------*
FORM hotspot_click USING pv_index     TYPE i
                         pv_fieldname TYPE lvc_fname.
  READ TABLE gt_disp INTO DATA(ls_disp) INDEX pv_index.
  IF sy-subrc <> 0.
    RETURN.
  ENDIF.

  CASE pv_fieldname.
    WHEN 'MATNR'.
      PERFORM display_material USING ls_disp.
  ENDCASE.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form double_click : 줄을 두 번 눌렀을 때
*&---------------------------------------------------------------------*
FORM double_click USING pv_index TYPE i.
  PERFORM show_units USING pv_index.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form display_material : 표준 트랜잭션으로 이동 (권한 점검 포함)
*&---------------------------------------------------------------------*
FORM display_material USING ps_disp TYPE gty_s_disp.
  " 넘기는 필드가 MARC-MATNR(40자리) 그대로라 자재 번호 길이 확장에 문제없다
  SET PARAMETER ID gc_param-matnr FIELD ps_disp-matnr.    "#EC CI_FLDEXT_OK[2215424]
  SET PARAMETER ID gc_param-werks FIELD ps_disp-werks.

  TRY.
      CALL TRANSACTION gc_tcode_material WITH AUTHORITY-CHECK AND SKIP FIRST SCREEN.
    CATCH cx_sy_authorization_error.
      MESSAGE 'No authorization to display the material.'(m05) TYPE 'S' DISPLAY LIKE 'E'.
  ENDTRY.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form show_units : 상세 내역을 팝업 ALV 로 표시 (자재의 단위 환산)
*&---------------------------------------------------------------------*
FORM show_units USING pv_index TYPE i.
  READ TABLE gt_disp INTO DATA(ls_disp) INDEX pv_index.
  IF sy-subrc <> 0.
    RETURN.
  ENDIF.

  SELECT meinh, umrez, umren, ean11
    FROM marm
    WHERE matnr = @ls_disp-matnr
    ORDER BY meinh
    INTO TABLE @DATA(lt_unit).
  IF sy-subrc <> 0.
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
ENDFORM.
