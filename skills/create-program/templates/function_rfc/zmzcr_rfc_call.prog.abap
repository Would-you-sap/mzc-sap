*&---------------------------------------------------------------------*
*& Report ZMZCR_RFC_CALL
*&---------------------------------------------------------------------*
*& 함수·RFC 템플릿의 호출 예제. 원격 호출 가능 함수 모듈을 부르는 쪽에서 챙길
*& 것을 보여 준다.
*&   - 목적지: NONE 은 같은 시스템의 다른 세션에서 함수를 돌린다. 다른 시스템을
*&     부르려면 SM59 에 만든 목적지 이름을 넣는다
*&   - 통신 오류: system_failure(함수가 덤프로 끝났거나 원격 호출 가능이 아님)와
*&     communication_failure(연결하지 못함). 둘 다 메시지를 받아 둔다
*&   - 업무 오류: 함수가 돌려준 BAPIRET2 테이블. 예외로는 오지 않는다
*& 읽은 줄을 저장 함수에 시험 실행으로 다시 보내므로 자료는 바뀌지 않는다.
*&---------------------------------------------------------------------*
REPORT zmzcr_rfc_call.

PARAMETERS:
  p_dest  TYPE rfcdest DEFAULT 'NONE' OBLIGATORY,
  p_werks TYPE zmzct_matmemo-werks,
  p_matnr TYPE zmzct_matmemo-matnr,
  p_max   TYPE i DEFAULT 100,
  p_test  AS CHECKBOX DEFAULT abap_true.     " 읽은 줄을 저장 함수에 시험 실행으로 보낸다

*----------------------------------------------------------------------*
* lcl_caller : 원격 함수 호출
*----------------------------------------------------------------------*
CLASS lcl_caller DEFINITION FINAL.
  PUBLIC SECTION.
    METHODS:
      constructor
        IMPORTING iv_dest TYPE rfcdest,
      read
        IMPORTING iv_werks       TYPE zmzct_matmemo-werks
                  iv_matnr       TYPE zmzct_matmemo-matnr
                  iv_max_rows    TYPE i
        RETURNING VALUE(rt_memo) TYPE zmzctt_matmemo,
      test_save
        IMPORTING it_memo TYPE zmzctt_matmemo.

  PRIVATE SECTION.
    CONSTANTS c_msglen TYPE i VALUE 255.

    DATA mv_dest TYPE rfcdest.

    METHODS:
      write_failure
        IMPORTING iv_subrc   TYPE sy-subrc
                  iv_message TYPE csequence,
      write_return
        IMPORTING it_return TYPE bapiret2_t.
ENDCLASS.

CLASS lcl_caller IMPLEMENTATION.
  METHOD constructor.
    mv_dest = iv_dest.
  ENDMETHOD.

  METHOD read.
    DATA: lt_return  TYPE bapiret2_t,
          lv_message TYPE c LENGTH c_msglen.

    CALL FUNCTION 'Z_MZC_MATMEMO_GET_LIST'
      DESTINATION mv_dest
      EXPORTING
        iv_werks              = iv_werks
        iv_matnr              = iv_matnr
        iv_max_rows           = iv_max_rows
      IMPORTING
        et_memo               = rt_memo
        et_return             = lt_return
      EXCEPTIONS
        system_failure        = 1 MESSAGE lv_message
        communication_failure = 2 MESSAGE lv_message
        OTHERS                = 3.
    IF sy-subrc <> 0.
      " 함수가 끝까지 돌지 못했으므로 받은 값은 버린다
      write_failure( iv_subrc = sy-subrc iv_message = lv_message ).
      CLEAR rt_memo.
      RETURN.
    ENDIF.

    write_return( lt_return ).

    " 자재 번호는 출력 길이(40자리) 그대로 쓴다. 자릿수를 정해 자르지 않는다
    LOOP AT rt_memo INTO DATA(ls_memo).
      WRITE: / ls_memo-werks, ls_memo-matnr,              "#EC CI_FLDEXT_OK[2215424]
               ls_memo-menge UNIT ls_memo-meins, ls_memo-meins, ls_memo-datbi, ls_memo-remark.
    ENDLOOP.

    DATA(lv_rows) = lines( rt_memo ).
    WRITE: / 'Rows read:', lv_rows.
  ENDMETHOD.

  METHOD test_save.
    DATA: lt_return  TYPE bapiret2_t,
          lv_message TYPE c LENGTH c_msglen.

    CALL FUNCTION 'Z_MZC_MATMEMO_SAVE'
      DESTINATION mv_dest
      EXPORTING
        it_memo               = it_memo
        iv_testrun            = abap_true
      IMPORTING
        et_return             = lt_return
      EXCEPTIONS
        system_failure        = 1 MESSAGE lv_message
        communication_failure = 2 MESSAGE lv_message
        OTHERS                = 3.
    IF sy-subrc <> 0.
      write_failure( iv_subrc = sy-subrc iv_message = lv_message ).
      RETURN.
    ENDIF.

    write_return( lt_return ).
  ENDMETHOD.

  METHOD write_failure.
    WRITE: / 'RFC failed, sy-subrc', iv_subrc, ':', iv_message.
  ENDMETHOD.

  METHOD write_return.
    " 줄 번호와 필드가 있으면 어느 줄의 무엇이 문제인지 알 수 있다
    LOOP AT it_return INTO DATA(ls_return).
      WRITE: / ls_return-type, ls_return-message(80), ls_return-parameter(12),
               ls_return-row, ls_return-field(12).
    ENDLOOP.
  ENDMETHOD.
ENDCLASS.

START-OF-SELECTION.
  DATA(go_caller) = NEW lcl_caller( p_dest ).

  DATA(gt_memo) = go_caller->read( iv_werks    = p_werks
                                   iv_matnr    = p_matnr
                                   iv_max_rows = p_max ).

  IF p_test = abap_true AND gt_memo IS NOT INITIAL.
    go_caller->test_save( gt_memo ).
  ENDIF.
