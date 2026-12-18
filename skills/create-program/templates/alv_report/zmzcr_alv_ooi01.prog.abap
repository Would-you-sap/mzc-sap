*&---------------------------------------------------------------------*
*& Include ZMZCR_ALV_OOI01 : 화면 PAI
*&---------------------------------------------------------------------*
*& OK 코드는 CHANGING 으로 넘긴다. 메서드가 값을 받아 두고 필드를 비운다.
*&---------------------------------------------------------------------*
MODULE exit_0100 INPUT.
  go_app->pai_exit( CHANGING cv_okcode = gv_okcode ).
ENDMODULE.

MODULE user_command_0100 INPUT.
  go_app->pai_user_command( CHANGING cv_okcode = gv_okcode ).
ENDMODULE.
