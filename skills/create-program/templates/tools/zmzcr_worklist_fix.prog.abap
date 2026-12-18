*&---------------------------------------------------------------------*
*& Report ZMZCR_WORKLIST_FIX
*&---------------------------------------------------------------------*
*& 비활성 버전은 저장돼 있는데 비활성 오브젝트 목록(DWINACTIV)에 등록이 빠진
*& 프로그램과 인클루드를 다시 등록한다. 실행한 뒤 다시 활성화하면 된다.
*&
*& 증상: ADT(MCP)로 소스를 저장한 뒤 활성화가 메시지 없이 실패한다. REPOSRC 에는
*& R3STATE = 'I' 행이 있는데 DWINACTIV 에는 행이 없다.
*&
*& 원인: 등록 함수 RS_INSERT_INTO_WORKING_AREA 는 세션에 들고 있는 목록 사본에
*& 오브젝트가 있으면 DB 에 쓰지 않는다. 다른 세션에서 활성화가 끝나 DB 행이
*& 지워져도 저장하는 세션의 사본에는 남아 있어 두 번째 저장부터 등록이 빠진다.
*& 그래서 사본에서 먼저 지우고 등록한다.
*&
*& 내가 바꾼 로컬 패키지($TMP)의 오브젝트만 대상으로 한다.
*&---------------------------------------------------------------------*
REPORT zmzcr_worklist_fix.

CONSTANTS:
  gc_local_pkg TYPE devclass    VALUE '$TMP',
  gc_inactive  TYPE c LENGTH 1  VALUE 'I',
  gc_source    TYPE e071-object VALUE 'REPS'.      " 프로그램·인클루드 소스

START-OF-SELECTION.
  SELECT r~progname
    FROM reposrc AS r
           INNER JOIN tadir AS t ON  t~pgmid    = 'R3TR'
                                 AND t~object   = 'PROG'
                                 AND t~obj_name = r~progname
    WHERE r~r3state  = @gc_inactive
      AND r~unam     = @sy-uname
      AND t~devclass = @gc_local_pkg
    ORDER BY r~progname
    INTO TABLE @DATA(gt_prog).

  LOOP AT gt_prog INTO DATA(gs_prog).
    DATA(gv_obj_name) = CONV e071-obj_name( gs_prog-progname ).

    SELECT SINGLE @abap_true
      FROM dwinactiv
      WHERE object   = @gc_source
        AND obj_name = @gv_obj_name
      INTO @DATA(gv_registered).
    IF sy-subrc = 0.
      CONTINUE.
    ENDIF.

    CALL FUNCTION 'RS_DELETE_FROM_WORKING_AREA'
      EXPORTING
        object       = gc_source
        obj_name     = gv_obj_name
        own_set_only = abap_true.

    CALL FUNCTION 'RS_INSERT_INTO_WORKING_AREA'
      EXPORTING
        object            = gc_source
        obj_name          = gv_obj_name
      EXCEPTIONS
        wrong_object_name = 1
        OTHERS            = 2.
    WRITE: / 'Registered', gs_prog-progname, ': sy-subrc', sy-subrc.
  ENDLOOP.

  COMMIT WORK.
