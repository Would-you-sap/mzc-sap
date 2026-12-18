FUNCTION z_mzc_matmemo_save
  IMPORTING
    VALUE(it_memo) TYPE zmzctt_matmemo
    VALUE(iv_testrun) TYPE testrun DEFAULT space
  EXPORTING
    VALUE(et_return) TYPE bapiret2_t.

  " 함수 모듈은 원격 인터페이스만 맡는다. 로직은 클래스에 있다
  et_return = NEW zcl_mzc_matmemo( )->save( it_memo    = it_memo
                                            iv_testrun = iv_testrun ).

ENDFUNCTION.
