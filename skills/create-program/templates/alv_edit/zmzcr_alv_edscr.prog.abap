*&---------------------------------------------------------------------*
*& Include ZMZCR_ALV_EDSCR : 선택 화면
*&---------------------------------------------------------------------*
SELECTION-SCREEN BEGIN OF BLOCK b01 WITH FRAME TITLE TEXT-s01.
  SELECT-OPTIONS:
    s_werks FOR gs_sel-werks MEMORY ID wrk,
    s_matnr FOR gs_sel-matnr.
SELECTION-SCREEN END OF BLOCK b01.

SELECTION-SCREEN BEGIN OF BLOCK b02 WITH FRAME TITLE TEXT-s02.
  PARAMETERS p_edit AS CHECKBOX.             " 변경 모드로 연다
SELECTION-SCREEN END OF BLOCK b02.
