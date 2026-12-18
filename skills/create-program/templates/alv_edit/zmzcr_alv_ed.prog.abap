*&---------------------------------------------------------------------*
*& Module      : (모듈)
*& Program ID  : ZMZCR_ALV_ED
*& Title       : [템플릿] 수정·저장 가능한 ALV
*& Author      : (작성자)
*& Create Date : (작성일)
*&---------------------------------------------------------------------*
*& MODIFICATION LOG
*&---------------------------------------------------------------------*
*& No.  Date        Author    Description
*&---------------------------------------------------------------------*
*& 001  (작성일)    (작성자)  Initial Coding
*&---------------------------------------------------------------------*
REPORT zmzcr_alv_ed.

INCLUDE zmzcr_alv_edt01.   " 전역 선언
INCLUDE zmzcr_alv_edscr.   " 선택 화면
INCLUDE zmzcr_alv_edcls.   " 로컬 클래스 (자료, 화면, 흐름)
INCLUDE zmzcr_alv_edo01.   " 화면 PBO
INCLUDE zmzcr_alv_edi01.   " 화면 PAI
INCLUDE zmzcr_alv_edtst.   " 단위 테스트

START-OF-SELECTION.
  " 선택 화면의 값은 여기서만 읽어 객체에 넘긴다. 클래스는 선택 화면을 직접 보지 않는다
  go_app = NEW #( VALUE #( werks = s_werks[]
                           matnr = s_matnr[] ) ).
  go_app->run( p_edit ).
