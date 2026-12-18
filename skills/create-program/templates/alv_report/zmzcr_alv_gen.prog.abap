*&---------------------------------------------------------------------*
*& Report ZMZCR_ALV_GEN
*&---------------------------------------------------------------------*
*& ALV 조회 리포트 템플릿(ZMZCR_ALV_OO)에 딸린 화면 0100, GUI 상태 0100,
*& GUI 제목 0100, 텍스트 풀(영어와 한국어)을 만든다. FORM 버전 참고본
*& (ZMZCR_ALV)도 화면과 텍스트가 같아 대상 이름만 바꿔 실행하면 된다.
*&
*& 화면·GUI 상태·텍스트 요소를 만드는 MCP 도구를 쓸 수 없는 접속(ADT 만 되는
*& 프로필)에서 쓰는 보조 프로그램이다. 로컬 패키지($TMP)의 프로그램만 대상으로
*& 하고, 다시 실행하면 같은 내용으로 덮어쓴다.
*&---------------------------------------------------------------------*
REPORT zmzcr_alv_gen.

PARAMETERS p_prog TYPE progname DEFAULT 'ZMZCR_ALV_OO' OBLIGATORY.

CONSTANTS:
  gc_dynnr     TYPE c LENGTH 4  VALUE '0100',
  gc_status    TYPE c LENGTH 20 VALUE '0100',
  gc_title     TYPE c LENGTH 20 VALUE '0100',
  gc_cua_code  TYPE c LENGTH 20 VALUE '000001',   " 메뉴 바·기능 키 설정 번호
  gc_but_code  TYPE c LENGTH 4  VALUE '0001',     " 애플리케이션 툴바 번호
  gc_local_pkg TYPE devclass    VALUE '$TMP',
  gc_langu_en  TYPE sy-langu    VALUE 'E',
  gc_langu_ko  TYPE sy-langu    VALUE '3',
  gc_inactive  TYPE c LENGTH 1  VALUE 'I'.

DATA gv_langu TYPE sy-langu.     " 대상 프로그램의 원어. 화면과 GUI 상태는 이 언어로 만든다

START-OF-SELECTION.
  PERFORM check_target.
  IF gv_langu IS INITIAL.
    RETURN.
  ENDIF.

  PERFORM write_textpools.
  PERFORM write_screen.
  PERFORM write_gui_status.
  COMMIT WORK.
  PERFORM activate.

*&---------------------------------------------------------------------*
*& Form check_target : 대상이 로컬 패키지의 프로그램인지 확인
*&---------------------------------------------------------------------*
FORM check_target.
  SELECT SINGLE devclass, masterlang
    FROM tadir
    WHERE pgmid    = 'R3TR'
      AND object   = 'PROG'
      AND obj_name = @p_prog
    INTO @DATA(ls_tadir).
  IF sy-subrc <> 0 OR ls_tadir-devclass <> gc_local_pkg.
    WRITE: / 'Stopped: target program must be a local object ($TMP):', p_prog.
    RETURN.
  ENDIF.

  gv_langu = ls_tadir-masterlang.
  WRITE: / 'Program', p_prog, 'original language', gv_langu.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form write_textpools : 텍스트 풀 (영어, 한국어)
*&---------------------------------------------------------------------*
*& 영어 문장은 소스의 리터럴과 같아야 한다. 선택 텍스트(S)는 앞 8자리가 예약 영역이고,
*& 'D       .' 은 딕셔너리의 필드 이름을 그대로 쓴다는 뜻이다.
*&---------------------------------------------------------------------*
FORM write_textpools.
  DATA lt_text TYPE STANDARD TABLE OF textpool WITH EMPTY KEY.

  lt_text = VALUE #(
    ( id = 'R'                 entry = 'ALV Report Template: Material Plant Data'            length = 70 )
    ( id = 'I' key = 'B01'     entry = 'Unit Conversion'                                     length = 30 )
    ( id = 'I' key = 'B02'     entry = 'Unit conversion of the selected material'            length = 60 )
    ( id = 'I' key = 'F01'     entry = 'Plant Name'                                          length = 20 )
    ( id = 'I' key = 'H01'     entry = 'Records'                                             length = 20 )
    ( id = 'I' key = 'M01'     entry = 'No data found.'                                      length = 40 )
    ( id = 'I' key = 'M02'     entry = '&1 records selected.'                                length = 40 )
    ( id = 'I' key = 'M03'     entry = 'Plants without display authorization were excluded.' length = 80 )
    ( id = 'I' key = 'M04'     entry = 'Select one row.'                                     length = 40 )
    ( id = 'I' key = 'M05'     entry = 'No authorization to display the material.'           length = 80 )
    ( id = 'I' key = 'M06'     entry = 'No unit conversion found.'                           length = 40 )
    ( id = 'I' key = 'S01'     entry = 'Selection'                                           length = 20 )
    ( id = 'I' key = 'S02'     entry = 'Options'                                             length = 20 )
    ( id = 'I' key = 'T01'     entry = 'Material Plant Data'                                 length = 40 )
    ( id = 'S' key = 'P_NODEL' entry = '        Exclude deleted materials'                   length = 38 )
    ( id = 'S' key = 'S_DISMM' entry = 'D       .'                                           length = 9 )
    ( id = 'S' key = 'S_MATNR' entry = 'D       .'                                           length = 9 )
    ( id = 'S' key = 'S_MTART' entry = 'D       .'                                           length = 9 )
    ( id = 'S' key = 'S_WERKS' entry = 'D       .'                                           length = 9 ) ).
  INSERT TEXTPOOL p_prog FROM lt_text LANGUAGE gc_langu_en.
  WRITE: / 'Text pool EN: sy-subrc', sy-subrc.

  lt_text = VALUE #(
    ( id = 'R'                 entry = '[템플릿] ALV 조회 리포트'                 length = 70 )
    ( id = 'I' key = 'B01'     entry = '단위 환산'                               length = 30 )
    ( id = 'I' key = 'B02'     entry = '선택한 자재의 단위 환산'                 length = 60 )
    ( id = 'I' key = 'F01'     entry = '플랜트 이름'                             length = 20 )
    ( id = 'I' key = 'H01'     entry = '조회 건수'                               length = 20 )
    ( id = 'I' key = 'M01'     entry = '조회된 자료가 없습니다.'                 length = 40 )
    ( id = 'I' key = 'M02'     entry = '&1건을 조회했습니다.'                    length = 40 )
    ( id = 'I' key = 'M03'     entry = '조회 권한이 없는 플랜트는 제외했습니다.' length = 80 )
    ( id = 'I' key = 'M04'     entry = '한 줄을 선택하십시오.'                   length = 40 )
    ( id = 'I' key = 'M05'     entry = '자재 조회 권한이 없습니다.'              length = 80 )
    ( id = 'I' key = 'M06'     entry = '단위 환산 정보가 없습니다.'              length = 40 )
    ( id = 'I' key = 'S01'     entry = '조회 조건'                               length = 20 )
    ( id = 'I' key = 'S02'     entry = '옵션'                                    length = 20 )
    ( id = 'I' key = 'T01'     entry = '자재 플랜트 데이터 조회'                 length = 40 )
    ( id = 'S' key = 'P_NODEL' entry = '        삭제 표시 자재 제외'              length = 38 )
    ( id = 'S' key = 'S_DISMM' entry = 'D       .'                               length = 9 )
    ( id = 'S' key = 'S_MATNR' entry = 'D       .'                               length = 9 )
    ( id = 'S' key = 'S_MTART' entry = 'D       .'                               length = 9 )
    ( id = 'S' key = 'S_WERKS' entry = 'D       .'                               length = 9 ) ).
  INSERT TEXTPOOL p_prog FROM lt_text LANGUAGE gc_langu_ko.
  WRITE: / 'Text pool KO: sy-subrc', sy-subrc.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form write_screen : 화면 0100 (OK 코드 필드 하나와 흐름 로직)
*&---------------------------------------------------------------------*
FORM write_screen.
  " 표준 함수의 TABLES 파라미터로 넘기는 테이블은 기본 키로 선언한다.
  " WITH EMPTY KEY 로 두면 함수 안쪽 호출에서 타입 불일치 덤프가 난다
  DATA: lt_containers TYPE dycatt_tab,
        lt_fields     TYPE dyfatc_tab,
        lt_flow       TYPE STANDARD TABLE OF rpy_dyflow WITH DEFAULT KEY.

  DATA(ls_header) = VALUE rpy_dyhead( program    = p_prog
                                      screen     = gc_dynnr
                                      language   = gv_langu
                                      descript   = 'ALV display'
                                      type       = 'N'
                                      nextscreen = gc_dynnr
                                      lines      = '027'
                                      columns    = '120' ).

  lt_containers = VALUE #( ( type = 'SCREEN' name = 'SCREEN' ) ).

  lt_fields = VALUE #( ( cont_type = 'SCREEN'
                         cont_name = 'SCREEN'
                         type      = 'OKCODE'
                         name      = 'GV_OKCODE'
                         text      = '____________________'
                         length    = '020'
                         vislength = '020'
                         height    = '001'
                         format    = 'CHAR'
                         input_fld = abap_true ) ).

  lt_flow = VALUE #( ( line = 'PROCESS BEFORE OUTPUT.' )
                     ( line = '  MODULE status_0100.' )
                     ( line = '  MODULE display_alv_0100.' )
                     ( line = '' )
                     ( line = 'PROCESS AFTER INPUT.' )
                     ( line = '  MODULE exit_0100 AT EXIT-COMMAND.' )
                     ( line = '  MODULE user_command_0100.' ) ).

  CALL FUNCTION 'RPY_DYNPRO_INSERT'
    EXPORTING
      header                 = ls_header
      suppress_exist_checks  = abap_true
    TABLES
      containers             = lt_containers
      fields_to_containers   = lt_fields
      flow_logic             = lt_flow
    EXCEPTIONS
      cancelled              = 1
      already_exists         = 2
      program_not_exists     = 3
      not_executed           = 4
      missing_required_field = 5
      illegal_field_value    = 6
      field_not_allowed      = 7
      not_generated          = 8
      illegal_field_position = 9
      OTHERS                 = 10.
  WRITE: / 'Screen', gc_dynnr, ': sy-subrc', sy-subrc.
  IF sy-subrc <> 0.
    WRITE: / sy-msgid, sy-msgno, sy-msgv1, sy-msgv2.
  ENDIF.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form write_gui_status : GUI 상태 0100 과 GUI 제목 0100
*&---------------------------------------------------------------------*
*& BACK(F3), EXIT(Shift+F3), CANC(F12) 는 기능 유형 E 라서 AT EXIT-COMMAND 모듈로
*& 간다. REFRESH(F5) 는 애플리케이션 툴바에도 올린다.
*&---------------------------------------------------------------------*
FORM write_gui_status.
  DATA: lt_sta TYPE STANDARD TABLE OF rsmpe_stat WITH DEFAULT KEY,
        lt_fun TYPE STANDARD TABLE OF rsmpe_funt WITH DEFAULT KEY,
        lt_men TYPE STANDARD TABLE OF rsmpe_men  WITH DEFAULT KEY,
        lt_mtx TYPE STANDARD TABLE OF rsmpe_mnlt WITH DEFAULT KEY,
        lt_act TYPE STANDARD TABLE OF rsmpe_act  WITH DEFAULT KEY,
        lt_but TYPE STANDARD TABLE OF rsmpe_but  WITH DEFAULT KEY,
        lt_pfk TYPE STANDARD TABLE OF rsmpe_pfk  WITH DEFAULT KEY,
        lt_set TYPE STANDARD TABLE OF rsmpe_staf WITH DEFAULT KEY,
        lt_doc TYPE STANDARD TABLE OF rsmpe_atrt WITH DEFAULT KEY,
        lt_tit TYPE STANDARD TABLE OF rsmpe_titt WITH DEFAULT KEY,
        lt_biv TYPE STANDARD TABLE OF rsmpe_buts WITH DEFAULT KEY.

  DATA(ls_adm) = VALUE rsmpe_adm( actcode = gc_cua_code
                                  pfkcode = gc_cua_code ).
  DATA(ls_tr_key) = VALUE trkey( obj_type = 'PROG'
                                 obj_name = p_prog
                                 sub_type = 'CUAD'
                                 sub_name = p_prog ).

  lt_sta = VALUE #( ( code     = gc_status
                      modal    = 'D'
                      actcode  = gc_cua_code
                      pfkcode  = gc_cua_code
                      butcode  = gc_but_code
                      int_note = 'ALV display' ) ).

  lt_fun = VALUE #(
    ( code = 'BACK'    textno = '001' type = 'E' text_type = 'S' fun_text = 'Back' )
    ( code = 'CANC'    textno = '001' type = 'E' text_type = 'S' fun_text = 'Cancel'
      text_name = 'ICON_CANCEL'  icon_id = '@0W@' )
    ( code = 'EXIT'    textno = '001' type = 'E' text_type = 'S' fun_text = 'Exit' )
    ( code = 'REFRESH' textno = '001'            text_type = 'S' fun_text = 'Refresh'
      text_name = 'ICON_REFRESH' icon_id = '@42@' icon_text = 'Refresh' info_text = 'Refresh' ) ).

  lt_pfk = VALUE #( ( code = gc_cua_code pfno = '03' funcode = 'BACK'    funno = '001' )
                    ( code = gc_cua_code pfno = '05' funcode = 'REFRESH' funno = '001' )
                    ( code = gc_cua_code pfno = '12' funcode = 'CANC'    funno = '001' )
                    ( code = gc_cua_code pfno = '15' funcode = 'EXIT'    funno = '001' ) ).

  lt_but = VALUE #( ( pfk_code = gc_cua_code code = gc_but_code no = '01' pfno = '05' ) ).

  lt_set = VALUE #( ( status = gc_status function = 'BACK' )
                    ( status = gc_status function = 'CANC' )
                    ( status = gc_status function = 'EXIT' )
                    ( status = gc_status function = 'REFRESH' ) ).

  lt_doc = VALUE #( ( obj_type = 'A' obj_code = gc_cua_code modal = 'D' int_note = 'ALV display' )
                    ( obj_type = 'P' obj_code = gc_cua_code modal = 'D' int_note = 'ALV display' )
                    ( obj_type = 'B' obj_code = gc_cua_code sub_code = gc_but_code
                      modal = 'D' int_note = 'ALV display' ) ).

  lt_tit = VALUE #( ( code = gc_title text = '&1' ) ).

  " 메뉴 페인터에서 부른 것으로 보이게 한다. abapGit 이 쓰는 처리와 같다 (SAP Note 2159455)
  sy-tcode = 'SE41' ##WRITE_OK.

  CALL FUNCTION 'RS_CUA_INTERNAL_WRITE'
    EXPORTING
      program   = p_prog
      language  = gv_langu
      tr_key    = ls_tr_key
      adm       = ls_adm
      state     = gc_inactive
    TABLES
      sta       = lt_sta
      fun       = lt_fun
      men       = lt_men
      mtx       = lt_mtx
      act       = lt_act
      but       = lt_but
      pfk       = lt_pfk
      set       = lt_set
      doc       = lt_doc
      tit       = lt_tit
      biv       = lt_biv
    EXCEPTIONS
      not_found = 1
      OTHERS    = 2.
  WRITE: / 'GUI status and title', gc_status, ': sy-subrc', sy-subrc.
  IF sy-subrc <> 0.
    WRITE: / sy-msgid, sy-msgno, sy-msgv1, sy-msgv2.
  ENDIF.
ENDFORM.

*&---------------------------------------------------------------------*
*& Form activate : 방금 만든 화면과 GUI 상태를 활성화
*&---------------------------------------------------------------------*
FORM activate.
  DATA lt_objects TYPE STANDARD TABLE OF dwinactiv WITH DEFAULT KEY.

  DATA(lv_pattern) = |{ p_prog }%|.

  " 화면은 이름이 '프로그램(40자리) + 화면 번호' 라서 LIKE 로 읽고 앞 40자리로 거른다
  SELECT *
    FROM dwinactiv
    WHERE obj_name LIKE @lv_pattern
      AND object   IN ('DYNP', 'CUAD', 'REPT')
    ORDER BY PRIMARY KEY
    INTO TABLE @lt_objects.
  DELETE lt_objects WHERE obj_name(40) <> p_prog.

  IF lt_objects IS INITIAL.
    WRITE / 'Nothing to activate.'.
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
  WRITE: / 'Activation of', lines( lt_objects ), 'objects: sy-subrc', sy-subrc.
ENDFORM.
