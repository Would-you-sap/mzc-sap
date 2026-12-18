*&---------------------------------------------------------------------*
*& Include ZMZCR_ALV_OOSCR : 선택 화면
*&---------------------------------------------------------------------*
SELECTION-SCREEN BEGIN OF BLOCK b01 WITH FRAME TITLE TEXT-s01.
  SELECT-OPTIONS:
    s_werks FOR gs_sel-werks MEMORY ID wrk,
    s_matnr FOR gs_sel-matnr,
    s_mtart FOR gs_sel-mtart,
    s_dismm FOR gs_sel-dismm.
SELECTION-SCREEN END OF BLOCK b01.

SELECTION-SCREEN BEGIN OF BLOCK b02 WITH FRAME TITLE TEXT-s02.
  PARAMETERS p_nodel AS CHECKBOX DEFAULT 'X'.
SELECTION-SCREEN END OF BLOCK b02.
