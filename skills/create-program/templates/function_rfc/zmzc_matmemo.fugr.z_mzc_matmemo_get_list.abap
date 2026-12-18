FUNCTION z_mzc_matmemo_get_list
  IMPORTING
    VALUE(iv_werks) TYPE werks_d
    VALUE(iv_matnr) TYPE matnr OPTIONAL
    VALUE(iv_max_rows) TYPE i DEFAULT 0
  EXPORTING
    VALUE(et_memo) TYPE zmzctt_matmemo
    VALUE(et_return) TYPE bapiret2_t.

  " 함수 모듈은 원격 인터페이스만 맡는다. 로직은 클래스에 있다
  NEW zcl_mzc_matmemo( )->get_list( EXPORTING iv_werks    = iv_werks
                                              iv_matnr    = iv_matnr
                                              iv_max_rows = iv_max_rows
                                    IMPORTING et_memo     = et_memo
                                              et_return   = et_return ).

ENDFUNCTION.
