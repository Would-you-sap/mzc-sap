*&---------------------------------------------------------------------*
*& Report ZSDR0200
*& 납품 현황 조회
*&---------------------------------------------------------------------*
REPORT zsdr0200.

TABLES: likp.

TYPES: BEGIN OF gty_out,
         vbeln TYPE likp-vbeln,      "납품서
         kunnr TYPE likp-kunnr,      "납품처
         wadat TYPE likp-wadat,      "계획 출고일
         wadat_ist TYPE likp-wadat_ist, "실제 출고일
         posnr TYPE lips-posnr,      "품목
         matnr TYPE lips-matnr,      "자재
         lfimg TYPE lips-lfimg,      "납품 수량
         vrkme TYPE lips-vrkme,      "단위
       END OF gty_out.

DATA: gt_out  TYPE STANDARD TABLE OF gty_out,
      gt_fcat TYPE lvc_t_fcat,
      gs_layo TYPE lvc_s_layo.

SELECTION-SCREEN BEGIN OF BLOCK b1 WITH FRAME TITLE TEXT-b01.
  SELECT-OPTIONS: s_vkorg FOR likp-vkorg OBLIGATORY,
                  s_wadat FOR likp-wadat OBLIGATORY,
                  s_kunnr FOR likp-kunnr.
SELECTION-SCREEN END OF BLOCK b1.

START-OF-SELECTION.
  PERFORM select_data.
  PERFORM build_fcat.
  PERFORM display.

*&---------------------------------------------------------------------*
FORM select_data.

  SELECT k~vbeln, k~kunnr, k~wadat, k~wadat_ist,
         p~posnr, p~matnr, p~lfimg, p~vrkme
    FROM likp AS k
    INNER JOIN lips AS p ON p~vbeln = k~vbeln
    WHERE k~vkorg IN @s_vkorg
      AND k~wadat IN @s_wadat
      AND k~kunnr IN @s_kunnr
    INTO CORRESPONDING FIELDS OF TABLE @gt_out.

  SORT gt_out BY vbeln posnr.

ENDFORM.

*&---------------------------------------------------------------------*
FORM build_fcat.

  PERFORM add_fcat USING 'VBELN'     'Delivery'(c01)        10.
  PERFORM add_fcat USING 'KUNNR'     'Ship-to'(c02)         10.
  PERFORM add_fcat USING 'WADAT'     'Planned GI Date'(c03) 10.
  PERFORM add_fcat USING 'WADAT_IST' 'Actual GI Date'(c04)  10.
  PERFORM add_fcat USING 'POSNR'     'Item'(c05)             6.
  PERFORM add_fcat USING 'MATNR'     'Material'(c06)        18.
  PERFORM add_fcat USING 'LFIMG'     'Delivery Qty'(c07)    13.
  PERFORM add_fcat USING 'VRKME'     'Unit'(c08)             4.

  gs_layo-zebra      = abap_true.
  gs_layo-cwidth_opt = abap_true.

ENDFORM.

*&---------------------------------------------------------------------*
FORM add_fcat USING pv_field TYPE lvc_fname
                    pv_text  TYPE clike
                    pv_len   TYPE i.

  DATA ls_fcat TYPE lvc_s_fcat.

  ls_fcat-fieldname = pv_field.
  ls_fcat-scrtext_m = pv_text.
  ls_fcat-coltext   = pv_text.
  ls_fcat-outputlen = pv_len.
  IF pv_field = 'LFIMG'.
    ls_fcat-qfieldname = 'VRKME'.
    ls_fcat-do_sum     = abap_true.
  ENDIF.
  APPEND ls_fcat TO gt_fcat.

ENDFORM.

*&---------------------------------------------------------------------*
FORM display.

  CALL FUNCTION 'REUSE_ALV_GRID_DISPLAY_LVC'
    EXPORTING
      i_callback_program = sy-repid
      is_layout_lvc      = gs_layo
      it_fieldcat_lvc    = gt_fcat
      i_save             = 'A'
    TABLES
      t_outtab           = gt_out
    EXCEPTIONS
      OTHERS             = 1.

ENDFORM.
