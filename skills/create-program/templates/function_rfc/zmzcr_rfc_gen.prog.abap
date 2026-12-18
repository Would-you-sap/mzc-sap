*&---------------------------------------------------------------------*
*& Report ZMZCR_RFC_GEN
*&---------------------------------------------------------------------*
*& 함수·RFC 템플릿(함수 그룹 ZMZC_MATMEMO, 클래스 ZCL_MZC_MATMEMO)에 딸린 것 가운데
*& MCP 도구로 만들 수 없는 세 가지를 만든다.
*&   1. 테이블 타입 (RFC 파라미터의 타입)
*&   2. 처리 유형이 "원격 호출 가능 모듈"인 함수 모듈의 빈 틀
*&   3. 클래스의 텍스트 풀 (영어와 한국어)
*& 구조, 클래스, 함수 그룹은 먼저 만들어 둔다. 함수 모듈의 소스는 이 프로그램을
*& 돌린 뒤에 올린다.
*&
*& 로컬 패키지($TMP)의 오브젝트만 대상으로 한다. 다시 실행하면 이미 있는 테이블
*& 타입과 함수 모듈은 건드리지 않고 텍스트 풀만 같은 내용으로 덮어쓴다.
*&---------------------------------------------------------------------*
REPORT zmzcr_rfc_gen.

PARAMETERS:
  p_fugr TYPE rs38l-area DEFAULT 'ZMZC_MATMEMO'    OBLIGATORY,
  p_clas TYPE seoclsname DEFAULT 'ZCL_MZC_MATMEMO' OBLIGATORY.

CONSTANTS:
  gc_ttyp      TYPE ddobjname    VALUE 'ZMZCTT_MATMEMO',  " 만들 테이블 타입
  gc_rowtype   TYPE ddobjname    VALUE 'ZMZCS_MATMEMO',   " 줄 타입. 미리 만들어 둔 구조
  gc_local_pkg TYPE devclass     VALUE '$TMP',
  gc_langu_en  TYPE sy-langu     VALUE 'E',
  gc_langu_ko  TYPE sy-langu     VALUE '3',
  gc_remote    TYPE rs38l-remote VALUE 'R',               " 처리 유형: 원격 호출 가능 모듈
  gc_active    TYPE c LENGTH 1   VALUE 'A',
  gc_version   TYPE dd02l-as4vers VALUE '0000'.           " 활성 버전의 버전 번호

DATA gv_langu TYPE sy-langu.     " 함수 그룹의 원어. 테이블 타입도 이 언어로 만든다

START-OF-SELECTION.
  PERFORM check_target.
  IF gv_langu IS INITIAL.
    RETURN.
  ENDIF.

  PERFORM write_table_type.
  PERFORM write_functions.
  PERFORM write_textpools.
  COMMIT WORK.
  PERFORM activate_textpool.

*&---------------------------------------------------------------------*
*& Form check_target : 대상이 로컬 패키지의 함수 그룹인지 확인
*&---------------------------------------------------------------------*
FORM check_target.
  SELECT SINGLE devclass, masterlang
    FROM tadir
    WHERE pgmid    = 'R3TR'
      AND object   = 'FUGR'
      AND obj_name = @p_fugr
    INTO @DATA(ls_tadir).
  IF sy-subrc <> 0 OR ls_tadir-devclass <> gc_local_pkg.
    WRITE: / 'Stopped: function group must be a local object ($TMP):', p_fugr.
    RETURN.
  ENDIF.

  gv_langu = ls_tadir-masterlang.
  WRITE: / 'Function group', p_fugr, 'original language', gv_langu.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form write_table_type : 테이블 타입 (줄 타입 = 구조, 표준 테이블, 기본 키)
*&---------------------------------------------------------------------*
*& RFC 파라미터는 딕셔너리 타입으로 선언해야 해서 테이블 타입이 따로 필요하다.
*& BAPIRET2_T 와 같은 설정으로 만든다.
*&---------------------------------------------------------------------*
FORM write_table_type.
  DATA: lv_obj_name TYPE tadir-obj_name,
        lv_rc       TYPE sy-subrc.

  SELECT SINGLE typename
    FROM dd40l
    WHERE typename = @gc_ttyp
      AND as4local = @gc_active
    INTO @DATA(lv_existing).
  IF sy-subrc = 0.
    WRITE: / 'Table type', lv_existing, 'already exists. Nothing changed.'.
    RETURN.
  ENDIF.

  SELECT SINGLE tabname
    FROM dd02l
    WHERE tabname  = @gc_rowtype
      AND as4local = @gc_active
      AND as4vers  = @gc_version
    INTO @DATA(lv_rowtype).
  IF sy-subrc <> 0.
    WRITE: / 'Table type skipped: line type does not exist:', gc_rowtype.
    RETURN.
  ENDIF.

  " 패키지에 등록한다
  lv_obj_name = gc_ttyp.
  CALL FUNCTION 'TR_TADIR_INTERFACE'
    EXPORTING
      wi_test_modus       = abap_false
      wi_tadir_pgmid      = 'R3TR'
      wi_tadir_object     = 'TTYP'
      wi_tadir_obj_name   = lv_obj_name
      wi_tadir_devclass   = gc_local_pkg
      wi_tadir_masterlang = gv_langu
    EXCEPTIONS
      OTHERS              = 1.
  IF sy-subrc <> 0.
    WRITE: / 'Table type: directory entry failed, sy-subrc', sy-subrc.
    RETURN.
  ENDIF.

  DATA(ls_dd40v) = VALUE dd40v( typename   = gc_ttyp
                                ddlanguage = gv_langu
                                rowtype    = lv_rowtype
                                rowkind    = 'S'        " 줄 타입이 구조다
                                datatype   = 'STRU'
                                accessmode = 'T'        " 표준 테이블
                                keydef     = 'D'        " 기본 키
                                keykind    = 'N'        " 유일하지 않은 키
                                ddtext     = 'RFC template: material memo lines' ).

  CALL FUNCTION 'DDIF_TTYP_PUT'
    EXPORTING
      name              = gc_ttyp
      dd40v_wa          = ls_dd40v
    EXCEPTIONS
      ttyp_not_found    = 1
      name_inconsistent = 2
      ttyp_inconsistent = 3
      put_failure       = 4
      put_refused       = 5
      OTHERS            = 6.
  IF sy-subrc <> 0.
    WRITE: / 'Table type: save failed, sy-subrc', sy-subrc.
    RETURN.
  ENDIF.

  CALL FUNCTION 'DDIF_TTYP_ACTIVATE'
    EXPORTING
      name        = gc_ttyp
    IMPORTING
      rc          = lv_rc
    EXCEPTIONS
      not_found   = 1
      put_failure = 2
      OTHERS      = 3.
  " rc 가 4 이하면 활성화된 것이다 (4 는 경고)
  WRITE: / 'Table type', gc_ttyp, ': sy-subrc', sy-subrc, 'rc', lv_rc.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form write_functions : 원격 호출 가능 함수 모듈의 빈 틀
*&---------------------------------------------------------------------*
*& 처리 유형은 함수 모듈의 속성이라 소스를 올리는 것으로는 바뀌지 않는다. 그래서
*& 만들 때 원격 호출 가능으로 만든다. 파라미터와 본문은 소스를 올릴 때 들어간다.
*& 이미 있는 함수 모듈은 건드리지 않는다. 처리 유형이 다르면 SE37 의 속성 탭에서 바꾼다.
*&---------------------------------------------------------------------*
FORM write_functions.
  TYPES:
    BEGIN OF lty_s_function,
      name TYPE rs38l-name,
      text TYPE tftit-stext,
    END OF lty_s_function.

  DATA lt_function TYPE STANDARD TABLE OF lty_s_function WITH EMPTY KEY.

  lt_function = VALUE #( ( name = 'Z_MZC_MATMEMO_GET_LIST' text = 'RFC template: read material memos' )
                         ( name = 'Z_MZC_MATMEMO_SAVE'     text = 'RFC template: save material memos' ) ).

  LOOP AT lt_function INTO DATA(ls_function).
    SELECT SINGLE fmode
      FROM tfdir
      WHERE funcname = @ls_function-name
      INTO @DATA(lv_fmode).
    IF sy-subrc = 0.
      IF lv_fmode = gc_remote.
        WRITE: / ls_function-name, 'already exists (remote-enabled). Nothing changed.'.
      ELSE.
        WRITE: / ls_function-name, 'exists but is not remote-enabled. Change it in SE37 (Attributes).'.
      ENDIF.
      CONTINUE.
    ENDIF.

    " error_message 는 함수 안에서 낸 메시지를 예외로 받는다. 화면 없이 돌려도 멈추지 않는다
    CALL FUNCTION 'RS_FUNCTIONMODULE_INSERT'
      EXPORTING
        funcname                = ls_function-name
        function_pool           = p_fugr
        remote_call             = gc_remote
        short_text              = ls_function-text
      EXCEPTIONS
        double_task             = 1
        error_message           = 2
        function_already_exists = 3
        invalid_function_pool   = 4
        invalid_name            = 5
        too_many_functions      = 6
        no_modify_permission    = 7
        no_show_permission      = 8
        enqueue_system_failure  = 9
        canceled_in_corr        = 10
        OTHERS                  = 11.
    WRITE: / ls_function-name, ': sy-subrc', sy-subrc.
    IF sy-subrc <> 0.
      WRITE: / sy-msgid, sy-msgno, sy-msgv1, sy-msgv2.
    ENDIF.
  ENDLOOP.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form write_textpools : 클래스의 텍스트 풀 (영어, 한국어)
*&---------------------------------------------------------------------*
*& 영어 문장은 소스의 리터럴과 같아야 한다. 모든 문장은 BAPIRET2 의 메시지 변수
*& 하나에도 들어가므로 50자를 넘기지 않는다.
*&---------------------------------------------------------------------*
FORM write_textpools.
  DATA lt_text TYPE STANDARD TABLE OF textpool WITH EMPTY KEY.

  SELECT SINGLE devclass
    FROM tadir
    WHERE pgmid    = 'R3TR'
      AND object   = 'CLAS'
      AND obj_name = @p_clas
    INTO @DATA(lv_devclass).
  IF sy-subrc <> 0 OR lv_devclass <> gc_local_pkg.
    WRITE: / 'Text pools skipped: class must be a local object ($TMP):', p_clas.
    RETURN.
  ENDIF.

  DATA(lv_classpool) = cl_oo_classname_service=>get_classpool_name( p_clas ).

  lt_text = VALUE #(
    ( id = 'I' key = 'E01' entry = 'Enter a plant.'                              length = 50 )
    ( id = 'I' key = 'E02' entry = 'Enter a material.'                           length = 50 )
    ( id = 'I' key = 'E03' entry = 'Material does not exist in the plant.'       length = 50 )
    ( id = 'I' key = 'E04' entry = 'Duplicate entry.'                            length = 50 )
    ( id = 'I' key = 'E05' entry = 'Valid-to date is in the past.'               length = 50 )
    ( id = 'I' key = 'M01' entry = 'No authorization to display the data.'       length = 50 )
    ( id = 'I' key = 'M02' entry = 'No authorization to change the data.'        length = 50 )
    ( id = 'I' key = 'M03' entry = 'The data is locked by &1.'                   length = 50 )
    ( id = 'I' key = 'M04' entry = 'No data was transferred.'                    length = 50 )
    ( id = 'I' key = 'M05' entry = 'Save failed. Nothing was changed.'           length = 50 )
    ( id = 'I' key = 'M06' entry = 'Saved: &1 added, &2 changed.'                length = 50 )
    ( id = 'I' key = 'M07' entry = 'Test run: no errors. Nothing was saved.'     length = 50 )
    ( id = 'I' key = 'M08' entry = 'Result limited to &1 rows. More rows exist.' length = 50 ) ).
  INSERT TEXTPOOL lv_classpool FROM lt_text LANGUAGE gc_langu_en.
  WRITE: / 'Text pool EN: sy-subrc', sy-subrc.

  lt_text = VALUE #(
    ( id = 'I' key = 'E01' entry = '플랜트를 입력하십시오.'                        length = 50 )
    ( id = 'I' key = 'E02' entry = '자재를 입력하십시오.'                          length = 50 )
    ( id = 'I' key = 'E03' entry = '플랜트에 없는 자재입니다.'                     length = 50 )
    ( id = 'I' key = 'E04' entry = '같은 항목이 두 번 있습니다.'                   length = 50 )
    ( id = 'I' key = 'E05' entry = '종료일이 지난 날짜입니다.'                     length = 50 )
    ( id = 'I' key = 'M01' entry = '조회 권한이 없습니다.'                         length = 50 )
    ( id = 'I' key = 'M02' entry = '변경 권한이 없습니다.'                         length = 50 )
    ( id = 'I' key = 'M03' entry = '&1 사용자가 잠그고 있습니다.'                  length = 50 )
    ( id = 'I' key = 'M04' entry = '넘겨받은 자료가 없습니다.'                     length = 50 )
    ( id = 'I' key = 'M05' entry = '저장하지 못했습니다. 변경된 내용은 없습니다.'  length = 50 )
    ( id = 'I' key = 'M06' entry = '저장: 추가 &1건, 변경 &2건'                    length = 50 )
    ( id = 'I' key = 'M07' entry = '시험 실행: 오류 없음. 저장하지 않았습니다.'    length = 50 )
    ( id = 'I' key = 'M08' entry = '&1건까지만 읽었습니다. 자료가 더 있습니다.'    length = 50 ) ).
  INSERT TEXTPOOL lv_classpool FROM lt_text LANGUAGE gc_langu_ko.
  WRITE: / 'Text pool KO: sy-subrc', sy-subrc.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form activate_textpool : 텍스트 풀이 비활성으로 남았으면 활성화
*&---------------------------------------------------------------------*
FORM activate_textpool.
  DATA lt_objects TYPE STANDARD TABLE OF dwinactiv WITH DEFAULT KEY.

  DATA(lv_classpool) = cl_oo_classname_service=>get_classpool_name( p_clas ).

  SELECT *
    FROM dwinactiv
    WHERE obj_name = @lv_classpool
      AND object   = 'REPT'
    ORDER BY PRIMARY KEY
    INTO TABLE @lt_objects.
  IF lt_objects IS INITIAL.
    RETURN.
  ENDIF.

  CALL FUNCTION 'RS_WORKING_OBJECTS_ACTIVATE'
    EXPORTING
      activate_ddic_objects  = abap_false
      with_popup             = abap_false
      ui_decoupled           = abap_true
    TABLES
      objects                = lt_objects
    EXCEPTIONS
      excecution_error       = 1
      cancelled              = 2
      insert_into_corr_error = 3
      OTHERS                 = 4.
  WRITE: / 'Text pool activation: sy-subrc', sy-subrc.
ENDFORM.
