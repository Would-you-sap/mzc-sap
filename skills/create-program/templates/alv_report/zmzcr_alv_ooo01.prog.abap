*&---------------------------------------------------------------------*
*& Include ZMZCR_ALV_OOO01 : 화면 PBO
*&---------------------------------------------------------------------*
*& 모듈은 객체에 넘기기만 한다. 처리는 lcl_app 과 lcl_view 에 있다.
*&---------------------------------------------------------------------*
MODULE status_0100 OUTPUT.
  go_app->pbo_status( ).
ENDMODULE.

MODULE display_alv_0100 OUTPUT.
  go_app->pbo_display( ).
ENDMODULE.
