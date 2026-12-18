*&---------------------------------------------------------------------*
*& Module      : (모듈)
*& Program ID  : ZMZCR_ALV_OO
*& Title       : [템플릿] ALV 조회 리포트
*& Author      : (작성자)
*& Create Date : (작성일)
*&---------------------------------------------------------------------*
*& MODIFICATION LOG
*&---------------------------------------------------------------------*
*& No.  Date        Author    Description
*&---------------------------------------------------------------------*
*& 001  (작성일)    (작성자)  Initial Coding
*&---------------------------------------------------------------------*
REPORT zmzcr_alv_oo.

INCLUDE zmzcr_alv_oot01.   " 전역 선언
INCLUDE zmzcr_alv_ooscr.   " 선택 화면
INCLUDE zmzcr_alv_oocls.   " 로컬 클래스 (조회, 화면, 흐름)
INCLUDE zmzcr_alv_ooo01.   " 화면 PBO
INCLUDE zmzcr_alv_ooi01.   " 화면 PAI
INCLUDE zmzcr_alv_ootst.   " 단위 테스트

START-OF-SELECTION.
  " 선택 화면의 값은 여기서만 읽어 객체에 넘긴다. 클래스는 선택 화면을 직접 보지 않는다
  go_app = NEW #( VALUE #( werks      = s_werks[]
                           matnr      = s_matnr[]
                           mtart      = s_mtart[]
                           dismm      = s_dismm[]
                           no_deleted = p_nodel ) ).
  go_app->run( ).
