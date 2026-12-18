*&---------------------------------------------------------------------*
*& Module      : (모듈)
*& Program ID  : ZMZCR_ALV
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
REPORT zmzcr_alv.

INCLUDE zmzcr_alvt01.   " 전역 선언
INCLUDE zmzcr_alvscr.   " 선택 화면
INCLUDE zmzcr_alvcls.   " ALV 이벤트 클래스
INCLUDE zmzcr_alvo01.   " 화면 PBO
INCLUDE zmzcr_alvi01.   " 화면 PAI
INCLUDE zmzcr_alvf01.   " 서브루틴

START-OF-SELECTION.
  PERFORM get_data.
  PERFORM display_data.
