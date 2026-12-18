*"* use this source file for your ABAP unit test classes
*----------------------------------------------------------------------*
* 읽기와 저장을 공개 메서드로 시험한다. 테이블을 테스트용 대역으로 바꿔 끼우므로
* INSERT·UPDATE 도 실제 테이블을 건드리지 않고, 시스템에 있는 자료와 무관하게
* 같은 결과가 나온다. 권한, 잠금, COMMIT·ROLLBACK 은 대역 클래스가 대신한다.
* 실행: 클래스를 열고 Ctrl+Shift+F10 (SE24, ADT 모두)
*----------------------------------------------------------------------*

*----------------------------------------------------------------------*
* ltd_matmemo : 권한과 잠금의 결과를 테스트가 정하고 LUW 종료를 지켜보는 대역
*----------------------------------------------------------------------*
CLASS ltd_matmemo DEFINITION INHERITING FROM zcl_mzc_matmemo FOR TESTING.
  PUBLIC SECTION.
    CONSTANTS:
      BEGIN OF c_luw,                        " 마지막으로 요청된 LUW 종료
        none     TYPE c LENGTH 1 VALUE space,
        commit   TYPE c LENGTH 1 VALUE 'C',
        rollback TYPE c LENGTH 1 VALUE 'R',
      END OF c_luw.

    DATA: mv_locked_by TYPE sy-uname,        " 값이 있으면 그 사용자가 잠근 것으로 한다
          mv_lock_held TYPE abap_bool,       " 잠갔고 아직 풀지 않았다
          mv_luw_end   TYPE c LENGTH 1.

    METHODS: deny_display,
             deny_change.

  PROTECTED SECTION.
    METHODS: is_authorized REDEFINITION,
             lock          REDEFINITION,
             unlock        REDEFINITION,
             end_luw       REDEFINITION.

  PRIVATE SECTION.
    DATA mv_denied_actvt TYPE activ_auth.    " 이 액티비티는 권한이 없는 것으로 한다
ENDCLASS.

CLASS ltd_matmemo IMPLEMENTATION.
  METHOD deny_display.
    mv_denied_actvt = c_actvt-display.
  ENDMETHOD.

  METHOD deny_change.
    mv_denied_actvt = c_actvt-change.
  ENDMETHOD.

  METHOD is_authorized.
    rv_authorized = xsdbool( iv_actvt <> mv_denied_actvt ).
  ENDMETHOD.

  METHOD lock.
    ev_locked_by = mv_locked_by.
    rv_locked    = xsdbool( mv_locked_by IS INITIAL ).
    mv_lock_held = rv_locked.
  ENDMETHOD.

  METHOD unlock.
    mv_lock_held = abap_false.
  ENDMETHOD.

  METHOD end_luw.
    mv_luw_end = COND #( WHEN iv_commit = abap_true THEN c_luw-commit ELSE c_luw-rollback ).
  ENDMETHOD.
ENDCLASS.

*----------------------------------------------------------------------*
* ltcl_matmemo : zcl_mzc_matmemo 시험
*----------------------------------------------------------------------*
CLASS ltcl_matmemo DEFINITION FINAL FOR TESTING DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    CONSTANTS:
      c_plant_a TYPE zmzct_matmemo-werks VALUE 'T001',
      c_plant_b TYPE zmzct_matmemo-werks VALUE 'T002',
      c_creator TYPE zmzct_matmemo-ernam VALUE 'CREATOR',
      c_created TYPE zmzct_matmemo-erdat VALUE '20250101',
      c_expired TYPE zmzct_matmemo-datbi VALUE '20200101',
      c_other   TYPE sy-uname            VALUE 'OTHERUSER'.

    CLASS-DATA go_sql TYPE REF TO if_osql_test_environment.

    DATA mo_cut TYPE REF TO ltd_matmemo.

    CLASS-METHODS:
      class_setup,
      class_teardown.

    METHODS:
      setup,
      stored_rows
        RETURNING VALUE(rt_db) TYPE zmzctt_matmemo,
      has_error
        IMPORTING it_return       TYPE bapiret2_t
                  iv_row          TYPE i
                  iv_field        TYPE bapiret2-field
        RETURNING VALUE(rv_found) TYPE abap_bool,

      lists_plant_rows_sorted       FOR TESTING,
      limits_rows_with_warning      FOR TESTING,
      list_requires_plant           FOR TESTING,
      list_requires_authorization   FOR TESTING,
      saves_new_and_changed_rows    FOR TESTING,
      ignores_unit_and_admin_input  FOR TESTING,
      leaves_unchanged_rows_alone   FOR TESTING,
      rejects_all_rows_on_one_error FOR TESTING,
      flags_missing_and_duplicate   FOR TESTING,
      checks_date_only_when_changed FOR TESTING,
      test_run_saves_nothing        FOR TESTING,
      save_requires_authorization   FOR TESTING,
      save_stops_on_foreign_lock    FOR TESTING,
      save_requires_rows            FOR TESTING.
ENDCLASS.

CLASS ltcl_matmemo IMPLEMENTATION.
  METHOD class_setup.
    go_sql = cl_osql_test_environment=>create(
               i_dependency_list = VALUE #( ( 'ZMZCT_MATMEMO' ) ( 'MARC' ) ( 'MARA' ) ) ).
  ENDMETHOD.

  METHOD class_teardown.
    go_sql->destroy( ).
  ENDMETHOD.

  METHOD setup.
    DATA: lt_mara TYPE STANDARD TABLE OF mara          WITH EMPTY KEY,
          lt_marc TYPE STANDARD TABLE OF marc          WITH EMPTY KEY,
          lt_memo TYPE STANDARD TABLE OF zmzct_matmemo WITH EMPTY KEY.

    go_sql->clear_doubles( ).

    lt_mara = VALUE #( ( matnr = 'TM-A' meins = 'EA' )
                       ( matnr = 'TM-B' meins = 'KG' )
                       ( matnr = 'TM-C' meins = 'EA' ) ).

    " TM-C 는 플랜트 A 에만 있다
    lt_marc = VALUE #( ( matnr = 'TM-A' werks = c_plant_a )
                       ( matnr = 'TM-B' werks = c_plant_a )
                       ( matnr = 'TM-C' werks = c_plant_a )
                       ( matnr = 'TM-A' werks = c_plant_b ) ).

    " 일부러 정렬 순서와 다르게 넣는다. 플랜트 A 의 TM-B 는 종료일이 지났다
    lt_memo = VALUE #( ( werks = c_plant_b matnr = 'TM-A' menge = 5  meins = 'EA'
                         remark = 'Memo B-A' ernam = c_creator erdat = c_created )
                       ( werks = c_plant_a matnr = 'TM-B' menge = 10 meins = 'KG' datbi = c_expired
                         remark = 'Memo A-B' ernam = c_creator erdat = c_created )
                       ( werks = c_plant_a matnr = 'TM-A' menge = 1  meins = 'EA'
                         remark = 'Memo A-A' ernam = c_creator erdat = c_created ) ).

    " 자재 번호가 든 테이블을 일반 타입 파라미터에 넘기면 필드 길이 점검이 알림을 낸다.
    " 테이블 타입 그대로 넘기므로 문제없다. 아래에서 테이블째 비교하는 줄도 같다
    go_sql->insert_test_data( lt_mara ).                  "#EC CI_FLDEXT_OK[2215424]
    go_sql->insert_test_data( lt_marc ).                  "#EC CI_FLDEXT_OK[2215424]
    go_sql->insert_test_data( lt_memo ).                  "#EC CI_FLDEXT_OK[2215424]

    mo_cut = NEW #( ).
  ENDMETHOD.

  METHOD stored_rows.
    " 대역 테이블에 지금 들어 있는 내용
    SELECT werks, matnr, menge, meins, datbi, remark, ernam, erdat, aenam, aedat
      FROM zmzct_matmemo
      ORDER BY werks, matnr
      INTO CORRESPONDING FIELDS OF TABLE @rt_db.
  ENDMETHOD.

  METHOD has_error.
    rv_found = xsdbool( line_exists( it_return[ type      = zcl_mzc_matmemo=>c_msgty-error
                                                parameter = zcl_mzc_matmemo=>c_parameter-memo
                                                row       = iv_row
                                                field     = iv_field ] ) ).
  ENDMETHOD.

  METHOD lists_plant_rows_sorted.
    mo_cut->get_list( EXPORTING iv_werks  = c_plant_a
                      IMPORTING et_memo   = DATA(lt_memo)
                                et_return = DATA(lt_return) ).

    " 플랜트 A 의 두 줄이 자재 순으로 나온다
    cl_abap_unit_assert=>assert_initial( lt_return ).
    cl_abap_unit_assert=>assert_equals( exp = 2 act = lines( lt_memo ) ).
    cl_abap_unit_assert=>assert_equals(
      exp = VALUE zmzcs_matmemo( werks = c_plant_a  matnr = 'TM-A'  menge  = 1
                                 meins = 'EA'       remark = 'Memo A-A'
                                 ernam = c_creator  erdat = c_created )
      act = lt_memo[ 1 ] ).
    cl_abap_unit_assert=>assert_equals( exp = 'TM-B' act = lt_memo[ 2 ]-matnr ).

    mo_cut->get_list( EXPORTING iv_werks = c_plant_a
                                iv_matnr = 'TM-B'
                      IMPORTING et_memo  = lt_memo ).
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_memo ) ).
    cl_abap_unit_assert=>assert_equals( exp = 'TM-B' act = lt_memo[ 1 ]-matnr ).
  ENDMETHOD.

  METHOD limits_rows_with_warning.
    mo_cut->get_list( EXPORTING iv_werks    = c_plant_a
                                iv_max_rows = 1
                      IMPORTING et_memo     = DATA(lt_memo)
                                et_return   = DATA(lt_return) ).

    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_memo ) ).
    cl_abap_unit_assert=>assert_equals( exp = 'TM-A' act = lt_memo[ 1 ]-matnr ).
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-warning
                                        act = lt_return[ 1 ]-type ).

    " 건수가 한도와 같으면 알리지 않는다
    mo_cut->get_list( EXPORTING iv_werks    = c_plant_a
                                iv_max_rows = 2
                      IMPORTING et_memo     = lt_memo
                                et_return   = lt_return ).
    cl_abap_unit_assert=>assert_equals( exp = 2 act = lines( lt_memo ) ).
    cl_abap_unit_assert=>assert_initial( lt_return ).
  ENDMETHOD.

  METHOD list_requires_plant.
    mo_cut->get_list( EXPORTING iv_werks  = VALUE #( )
                      IMPORTING et_memo   = DATA(lt_memo)
                                et_return = DATA(lt_return) ).

    cl_abap_unit_assert=>assert_initial( lt_memo ).
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-error
                                        act = lt_return[ 1 ]-type ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_parameter-werks
                                        act = lt_return[ 1 ]-parameter ).
  ENDMETHOD.

  METHOD list_requires_authorization.
    mo_cut->deny_display( ).

    mo_cut->get_list( EXPORTING iv_werks  = c_plant_a
                      IMPORTING et_memo   = DATA(lt_memo)
                                et_return = DATA(lt_return) ).

    cl_abap_unit_assert=>assert_initial( lt_memo ).
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-error
                                        act = lt_return[ 1 ]-type ).
  ENDMETHOD.

  METHOD saves_new_and_changed_rows.
    DATA(lt_return) = mo_cut->save( VALUE #(
                        ( werks = c_plant_a matnr = 'TM-A' menge = 99 remark = 'Changed' )   " 변경
                        ( werks = c_plant_a matnr = 'TM-C' menge = 7  remark = 'New' ) ) ).  " 추가

    " 성공 메시지 하나, COMMIT 요청, 잠금 해제
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-success
                                        act = lt_return[ 1 ]-type ).
    cl_abap_unit_assert=>assert_equals( exp = ltd_matmemo=>c_luw-commit act = mo_cut->mv_luw_end ).
    cl_abap_unit_assert=>assert_false( mo_cut->mv_lock_held ).

    DATA(lt_db) = stored_rows( ).
    cl_abap_unit_assert=>assert_equals( exp = 4 act = lines( lt_db ) ).

    " 변경한 줄: 생성 정보는 그대로 남고 변경 정보가 들어간다
    DATA(ls_changed) = lt_db[ werks = c_plant_a matnr = 'TM-A' ].
    cl_abap_unit_assert=>assert_equals( exp = 99        act = ls_changed-menge ).
    cl_abap_unit_assert=>assert_equals( exp = 'Changed' act = ls_changed-remark ).
    cl_abap_unit_assert=>assert_equals( exp = c_creator act = ls_changed-ernam ).
    cl_abap_unit_assert=>assert_equals( exp = c_created act = ls_changed-erdat ).
    cl_abap_unit_assert=>assert_equals( exp = sy-uname  act = ls_changed-aenam ).
    cl_abap_unit_assert=>assert_equals( exp = sy-datum  act = ls_changed-aedat ).

    " 추가한 줄: 생성 정보가 들어간다
    DATA(ls_new) = lt_db[ werks = c_plant_a matnr = 'TM-C' ].
    cl_abap_unit_assert=>assert_equals( exp = 7        act = ls_new-menge ).
    cl_abap_unit_assert=>assert_equals( exp = sy-uname act = ls_new-ernam ).
    cl_abap_unit_assert=>assert_equals( exp = sy-datum act = ls_new-erdat ).
    cl_abap_unit_assert=>assert_initial( ls_new-aenam ).

    " 보내지 않은 줄은 그대로다
    cl_abap_unit_assert=>assert_initial( lt_db[ werks = c_plant_a matnr = 'TM-B' ]-aenam ).
  ENDMETHOD.

  METHOD ignores_unit_and_admin_input.
    mo_cut->save( VALUE #( ( werks = c_plant_a  matnr = 'TM-C'      menge = 3  meins = 'KG'
                             ernam = c_other    erdat = '19990101'
                             aenam = c_other    aedat = '19990101' ) ) ).

    DATA(lt_db) = stored_rows( ).
    DATA(ls_new) = lt_db[ werks = c_plant_a matnr = 'TM-C' ].

    " 단위는 자재의 기본 단위, 생성 정보는 지금 사용자와 오늘 날짜다
    cl_abap_unit_assert=>assert_equals( exp = 'EA'     act = ls_new-meins ).
    cl_abap_unit_assert=>assert_equals( exp = sy-uname act = ls_new-ernam ).
    cl_abap_unit_assert=>assert_equals( exp = sy-datum act = ls_new-erdat ).
    cl_abap_unit_assert=>assert_initial( ls_new-aenam ).
    cl_abap_unit_assert=>assert_initial( ls_new-aedat ).
  ENDMETHOD.

  METHOD leaves_unchanged_rows_alone.
    " 저장된 값 그대로 보내면 변경으로 치지 않는다
    DATA(lt_return) = mo_cut->save( VALUE #(
                        ( werks = c_plant_a matnr = 'TM-A' menge = 1 remark = 'Memo A-A' ) ) ).

    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-success
                                        act = lt_return[ 1 ]-type ).

    DATA(lt_db) = stored_rows( ).
    cl_abap_unit_assert=>assert_initial( lt_db[ werks = c_plant_a matnr = 'TM-A' ]-aenam ).
  ENDMETHOD.

  METHOD rejects_all_rows_on_one_error.
    DATA(lt_before) = stored_rows( ).

    DATA(lt_return) = mo_cut->save( VALUE #(
                        ( werks = c_plant_a matnr = 'TM-A' menge = 99 )     " 문제없는 줄
                        ( werks = c_plant_b matnr = 'TM-C' menge = 1 ) ) ). " 플랜트 B 에 없는 자재

    " 오류는 둘째 줄의 자재를 짚는다
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_true( has_error( it_return = lt_return
                                                 iv_row    = 2
                                                 iv_field  = zcl_mzc_matmemo=>c_field-matnr ) ).

    " 문제없는 줄도 저장되지 않는다. ROLLBACK 요청, 잠금 해제
    cl_abap_unit_assert=>assert_equals( exp = lt_before act = stored_rows( ) ).  "#EC CI_FLDEXT_OK[2215424]
    cl_abap_unit_assert=>assert_equals( exp = ltd_matmemo=>c_luw-rollback act = mo_cut->mv_luw_end ).
    cl_abap_unit_assert=>assert_false( mo_cut->mv_lock_held ).
  ENDMETHOD.

  METHOD flags_missing_and_duplicate.
    DATA(lt_return) = mo_cut->save( VALUE #(
                        ( menge = 1 )                               " 키가 없다
                        ( werks = c_plant_a matnr = 'TM-C' )
                        ( werks = c_plant_a matnr = 'TM-C' ) ) ).   " 앞줄과 같은 키

    cl_abap_unit_assert=>assert_equals( exp = 3 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_true( has_error( it_return = lt_return
                                                 iv_row    = 1
                                                 iv_field  = zcl_mzc_matmemo=>c_field-werks ) ).
    cl_abap_unit_assert=>assert_true( has_error( it_return = lt_return
                                                 iv_row    = 1
                                                 iv_field  = zcl_mzc_matmemo=>c_field-matnr ) ).
    " 먼저 나온 줄은 두고 뒤에 나온 줄을 짚는다
    cl_abap_unit_assert=>assert_true( has_error( it_return = lt_return
                                                 iv_row    = 3
                                                 iv_field  = zcl_mzc_matmemo=>c_field-matnr ) ).
  ENDMETHOD.

  METHOD checks_date_only_when_changed.
    " 종료일이 지난 채 저장돼 있던 줄은 날짜를 그대로 보내면 걸리지 않는다
    DATA(lt_return) = mo_cut->save( VALUE #(
                        ( werks = c_plant_a matnr = 'TM-B' menge = 11 datbi = c_expired ) ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-success
                                        act = lt_return[ 1 ]-type ).

    " 지난 날짜로 바꾸면 걸린다
    lt_return = mo_cut->save( VALUE #(
                  ( werks = c_plant_a matnr = 'TM-A' datbi = CONV #( sy-datum - 1 ) ) ) ).
    cl_abap_unit_assert=>assert_true( has_error( it_return = lt_return
                                                 iv_row    = 1
                                                 iv_field  = zcl_mzc_matmemo=>c_field-datbi ) ).

    " 오늘 날짜는 된다
    lt_return = mo_cut->save( VALUE #(
                  ( werks = c_plant_a matnr = 'TM-A' datbi = sy-datum ) ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-success
                                        act = lt_return[ 1 ]-type ).
  ENDMETHOD.

  METHOD test_run_saves_nothing.
    DATA(lt_before) = stored_rows( ).

    DATA(lt_return) = mo_cut->save( it_memo    = VALUE #( ( werks = c_plant_a matnr = 'TM-C' menge = 7 ) )
                                    iv_testrun = abap_true ).

    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-success
                                        act = lt_return[ 1 ]-type ).
    cl_abap_unit_assert=>assert_equals( exp = lt_before act = stored_rows( ) ).  "#EC CI_FLDEXT_OK[2215424]
    cl_abap_unit_assert=>assert_equals( exp = ltd_matmemo=>c_luw-rollback act = mo_cut->mv_luw_end ).
    cl_abap_unit_assert=>assert_false( mo_cut->mv_lock_held ).

    " 시험 실행도 오류는 그대로 알린다
    lt_return = mo_cut->save( it_memo    = VALUE #( ( werks = c_plant_b matnr = 'TM-C' ) )
                              iv_testrun = abap_true ).
    cl_abap_unit_assert=>assert_true( has_error( it_return = lt_return
                                                 iv_row    = 1
                                                 iv_field  = zcl_mzc_matmemo=>c_field-matnr ) ).
  ENDMETHOD.

  METHOD save_requires_authorization.
    mo_cut->deny_change( ).
    DATA(lt_before) = stored_rows( ).

    DATA(lt_return) = mo_cut->save( VALUE #( ( werks = c_plant_a matnr = 'TM-C' ) ) ).

    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-error
                                        act = lt_return[ 1 ]-type ).
    cl_abap_unit_assert=>assert_equals( exp = lt_before act = stored_rows( ) ).  "#EC CI_FLDEXT_OK[2215424]

    " 잠그기 전에 돌아간다. LUW 도 건드리지 않는다
    cl_abap_unit_assert=>assert_false( mo_cut->mv_lock_held ).
    cl_abap_unit_assert=>assert_equals( exp = ltd_matmemo=>c_luw-none act = mo_cut->mv_luw_end ).
  ENDMETHOD.

  METHOD save_stops_on_foreign_lock.
    mo_cut->mv_locked_by = c_other.
    DATA(lt_before) = stored_rows( ).

    DATA(lt_return) = mo_cut->save( VALUE #( ( werks = c_plant_a matnr = 'TM-C' ) ) ).

    " 잠근 사용자를 메시지에 담아 돌려준다
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-error
                                        act = lt_return[ 1 ]-type ).
    cl_abap_unit_assert=>assert_true( xsdbool( lt_return[ 1 ]-message CS c_other ) ).
    cl_abap_unit_assert=>assert_equals( exp = lt_before act = stored_rows( ) ).  "#EC CI_FLDEXT_OK[2215424]
  ENDMETHOD.

  METHOD save_requires_rows.
    DATA(lt_return) = mo_cut->save( VALUE #( ) ).

    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_return ) ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_msgty-error
                                        act = lt_return[ 1 ]-type ).
    cl_abap_unit_assert=>assert_equals( exp = zcl_mzc_matmemo=>c_parameter-memo
                                        act = lt_return[ 1 ]-parameter ).
  ENDMETHOD.
ENDCLASS.
