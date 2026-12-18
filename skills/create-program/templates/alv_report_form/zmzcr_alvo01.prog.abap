*&---------------------------------------------------------------------*
*& Include ZMZCR_ALVO01 : 화면 PBO
*&---------------------------------------------------------------------*
MODULE status_0100 OUTPUT.
  SET PF-STATUS gc_pf_status.
  SET TITLEBAR gc_titlebar WITH 'Material Plant Data'(t01).
ENDMODULE.

MODULE display_alv_0100 OUTPUT.
  PERFORM display_alv.
ENDMODULE.
