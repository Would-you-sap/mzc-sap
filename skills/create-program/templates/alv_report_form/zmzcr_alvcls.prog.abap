*&---------------------------------------------------------------------*
*& Include ZMZCR_ALVCLS : ALV 이벤트 클래스
*&---------------------------------------------------------------------*
*& 이벤트를 받아 서브루틴으로 넘기기만 한다. 처리 로직은 F01 에 둔다.
*&---------------------------------------------------------------------*
CLASS lcl_event_receiver DEFINITION FINAL.
  PUBLIC SECTION.
    METHODS:
      on_hotspot_click FOR EVENT hotspot_click OF cl_gui_alv_grid
        IMPORTING e_row_id e_column_id es_row_no,
      on_double_click FOR EVENT double_click OF cl_gui_alv_grid
        IMPORTING e_row es_row_no,
      on_toolbar FOR EVENT toolbar OF cl_gui_alv_grid
        IMPORTING e_object,
      on_user_command FOR EVENT user_command OF cl_gui_alv_grid
        IMPORTING e_ucomm.
ENDCLASS.

CLASS lcl_event_receiver IMPLEMENTATION.
  METHOD on_hotspot_click.
    " 줄 번호는 es_row_no-row_id (INT4) 로 받는다. e_row_id-index 는 NUMC 라 넘길 수 없다
    IF e_row_id-rowtype IS INITIAL.          " 합계·소계 줄은 제외
      PERFORM hotspot_click USING es_row_no-row_id e_column_id-fieldname.
    ENDIF.
  ENDMETHOD.

  METHOD on_double_click.
    IF e_row-rowtype IS INITIAL.
      PERFORM double_click USING es_row_no-row_id.
    ENDIF.
  ENDMETHOD.

  METHOD on_toolbar.
    PERFORM add_toolbar_buttons USING e_object.
  ENDMETHOD.

  METHOD on_user_command.
    PERFORM grid_user_command USING e_ucomm.
  ENDMETHOD.
ENDCLASS.
