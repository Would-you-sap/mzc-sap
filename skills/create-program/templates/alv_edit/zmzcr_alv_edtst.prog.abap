*&---------------------------------------------------------------------*
*& Include ZMZCR_ALV_EDTST : 단위 테스트
*&---------------------------------------------------------------------*
*& 자료 클래스(lcl_data)의 읽기, 입력 점검, 변경 비교, 저장을 시험한다. 테이블을
*& 테스트용 대역으로 바꿔 끼우므로 INSERT·UPDATE·DELETE 도 실제 테이블을 건드리지
*& 않고, 시스템에 있는 자료와 무관하게 같은 결과가 나온다.
*& 실행: 프로그램을 열고 Ctrl+Shift+F10 (SE38, ADT 모두)
*&---------------------------------------------------------------------*

*----------------------------------------------------------------------*
* ltd_data : 권한 점검 결과를 테스트가 정하는 대역
*----------------------------------------------------------------------*
CLASS ltd_data DEFINITION INHERITING FROM lcl_data FOR TESTING.
  PUBLIC SECTION.
    DATA mv_denied_actvt TYPE activ_auth.    " 이 액티비티는 권한이 없는 것으로 한다

  PROTECTED SECTION.
    METHODS is_authorized REDEFINITION.
ENDCLASS.

CLASS ltd_data IMPLEMENTATION.
  METHOD is_authorized.
    rv_authorized = xsdbool( iv_actvt <> mv_denied_actvt ).
  ENDMETHOD.
ENDCLASS.

*----------------------------------------------------------------------*
* ltcl_data : lcl_data 시험
*----------------------------------------------------------------------*
CLASS ltcl_data DEFINITION FINAL FOR TESTING DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    CONSTANTS:
      c_plant_a TYPE zmzct_matmemo-werks VALUE 'T001',
      c_plant_b TYPE zmzct_matmemo-werks VALUE 'T002',
      c_creator TYPE zmzct_matmemo-ernam VALUE 'CREATOR',
      c_created TYPE zmzct_matmemo-erdat VALUE '20250101',
      c_expired TYPE zmzct_matmemo-datbi VALUE '20200101'.

    CLASS-DATA go_sql TYPE REF TO if_osql_test_environment.

    CLASS-METHODS:
      class_setup,
      class_teardown.

    METHODS:
      setup,
      create_cut
        IMPORTING is_selection  TYPE gty_s_selection OPTIONAL
        RETURNING VALUE(ro_cut) TYPE REF TO ltd_data,
      stored_rows
        RETURNING VALUE(rt_db) TYPE gty_t_memo,

      reads_selected_rows_sorted    FOR TESTING,
      checks_authorization          FOR TESTING,
      derives_text_and_unit         FOR TESTING,
      flags_missing_keys            FOR TESTING,
      flags_material_not_in_plant   FOR TESTING,
      flags_key_stored_elsewhere    FOR TESTING,
      flags_duplicate_new_rows      FOR TESTING,
      checks_date_only_when_changed FOR TESTING,
      detects_changes               FOR TESTING,
      saves_insert_update_delete    FOR TESTING,
      fails_when_key_added_meanwhile FOR TESTING.
ENDCLASS.

CLASS ltcl_data IMPLEMENTATION.
  METHOD class_setup.
    go_sql = cl_osql_test_environment=>create(
               i_dependency_list = VALUE #( ( 'ZMZCT_MATMEMO' ) ( 'MARC' ) ( 'MARA' ) ( 'MAKT' ) ) ).
  ENDMETHOD.

  METHOD class_teardown.
    go_sql->destroy( ).
  ENDMETHOD.

  METHOD setup.
    DATA: lt_mara TYPE STANDARD TABLE OF mara          WITH EMPTY KEY,
          lt_marc TYPE STANDARD TABLE OF marc          WITH EMPTY KEY,
          lt_makt TYPE STANDARD TABLE OF makt          WITH EMPTY KEY,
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

    " TM-B 는 로그온 언어의 자재 내역이 없다
    lt_makt = VALUE #( ( matnr = 'TM-A' spras = sy-langu maktx = 'Test material A' )
                       ( matnr = 'TM-C' spras = sy-langu maktx = 'Test material C' ) ).

    " 일부러 정렬 순서와 다르게 넣는다. 플랜트 A 의 TM-B 는 종료일이 지났다
    lt_memo = VALUE #( ( werks = c_plant_b matnr = 'TM-A' menge = 5  meins = 'EA'
                         remark = 'Memo B-A' ernam = c_creator erdat = c_created )
                       ( werks = c_plant_a matnr = 'TM-B' menge = 10 meins = 'KG' datbi = c_expired
                         remark = 'Memo A-B' ernam = c_creator erdat = c_created )
                       ( werks = c_plant_a matnr = 'TM-A' menge = 1  meins = 'EA'
                         remark = 'Memo A-A' ernam = c_creator erdat = c_created ) ).

    " 자재 번호가 든 테이블을 일반 타입 파라미터에 넘기면 필드 길이 점검이 알림을 낸다.
    " 테이블 타입 그대로 넘기므로 문제없다
    go_sql->insert_test_data( lt_mara ).                  "#EC CI_FLDEXT_OK[2215424]
    go_sql->insert_test_data( lt_marc ).                  "#EC CI_FLDEXT_OK[2215424]
    go_sql->insert_test_data( lt_makt ).                  "#EC CI_FLDEXT_OK[2215424]
    go_sql->insert_test_data( lt_memo ).                  "#EC CI_FLDEXT_OK[2215424]
  ENDMETHOD.

  METHOD create_cut.
    ro_cut = NEW #( is_selection ).
  ENDMETHOD.

  METHOD stored_rows.
    " 대역 테이블에 지금 들어 있는 내용
    SELECT werks, matnr, menge, meins, datbi, remark, ernam, erdat, aenam, aedat
      FROM zmzct_matmemo
      ORDER BY werks, matnr
      INTO CORRESPONDING FIELDS OF TABLE @rt_db.
  ENDMETHOD.

  METHOD reads_selected_rows_sorted.
    DATA(lt_all) = create_cut( )->read( ).

    " 플랜트, 자재 순으로 정렬되고 자재 내역이 붙는다. 내역이 없어도 줄은 남는다
    cl_abap_unit_assert=>assert_equals( exp = 3 act = lines( lt_all ) ).
    cl_abap_unit_assert=>assert_equals(
      exp = VALUE gty_s_memo( werks = c_plant_a  matnr  = 'TM-A'  maktx = 'Test material A'
                              menge = 1          meins  = 'EA'    remark = 'Memo A-A'
                              ernam = c_creator  erdat  = c_created )
      act = lt_all[ 1 ] ).
    cl_abap_unit_assert=>assert_equals( exp = 'TM-B'    act = lt_all[ 2 ]-matnr ).
    cl_abap_unit_assert=>assert_initial( lt_all[ 2 ]-maktx ).
    cl_abap_unit_assert=>assert_equals( exp = c_plant_b act = lt_all[ 3 ]-werks ).

    DATA(lt_plant_b) = create_cut( VALUE #(
                         werks = VALUE #( ( sign = 'I' option = 'EQ' low = c_plant_b ) ) ) )->read( ).
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_plant_b ) ).
  ENDMETHOD.

  METHOD checks_authorization.
    DATA(lo_cut) = create_cut( ).
    lo_cut->mv_denied_actvt = gc_actvt-change.

    cl_abap_unit_assert=>assert_true( lo_cut->may_display( ) ).
    cl_abap_unit_assert=>assert_false( lo_cut->may_change( ) ).
  ENDMETHOD.

  METHOD derives_text_and_unit.
    DATA(lo_cut) = create_cut( ).

    DATA(ls_known) = VALUE gty_s_memo( matnr = 'TM-A' ).
    lo_cut->derive( CHANGING cs_memo = ls_known ).
    cl_abap_unit_assert=>assert_equals( exp = 'Test material A' act = ls_known-maktx ).
    cl_abap_unit_assert=>assert_equals( exp = 'EA'              act = ls_known-meins ).

    " 없는 자재로 바꾸면 앞서 채운 값이 남지 않는다
    DATA(ls_unknown) = VALUE gty_s_memo( matnr = 'TM-X' maktx = 'Old text' meins = 'KG' ).
    lo_cut->derive( CHANGING cs_memo = ls_unknown ).
    cl_abap_unit_assert=>assert_initial( ls_unknown-maktx ).
    cl_abap_unit_assert=>assert_initial( ls_unknown-meins ).
  ENDMETHOD.

  METHOD flags_missing_keys.
    DATA(lt_error) = create_cut( )->validate( VALUE #( ( menge = 1 ) ) ).

    cl_abap_unit_assert=>assert_equals( exp = 2 act = lines( lt_error ) ).
    cl_abap_unit_assert=>assert_true( xsdbool( line_exists( lt_error[ row = 1 fieldname = gc_field-werks ] ) ) ).
    cl_abap_unit_assert=>assert_true( xsdbool( line_exists( lt_error[ row = 1 fieldname = gc_field-matnr ] ) ) ).
  ENDMETHOD.

  METHOD flags_material_not_in_plant.
    DATA(lo_cut) = create_cut( ).
    lo_cut->read( ).

    DATA(lt_error) = lo_cut->validate( VALUE #( ( werks = c_plant_a matnr = 'TM-C' )
                                                ( werks = c_plant_b matnr = 'TM-C' ) ) ).

    " 둘째 줄만 걸린다. 플랜트 B 에는 TM-C 가 없다
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_error ) ).
    cl_abap_unit_assert=>assert_equals( exp = 2              act = lt_error[ 1 ]-row ).
    cl_abap_unit_assert=>assert_equals( exp = gc_field-matnr act = lt_error[ 1 ]-fieldname ).
  ENDMETHOD.

  METHOD flags_key_stored_elsewhere.
    " 플랜트 A 만 읽은 화면에서 플랜트 B 에 이미 저장된 키를 새로 넣는 경우
    DATA(lo_cut) = create_cut( VALUE #(
                     werks = VALUE #( ( sign = 'I' option = 'EQ' low = c_plant_a ) ) ) ).
    DATA(lt_memo) = lo_cut->read( ).
    APPEND VALUE #( werks = c_plant_b matnr = 'TM-A' ) TO lt_memo.

    DATA(lt_error) = lo_cut->validate( lt_memo ).

    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_error ) ).
    cl_abap_unit_assert=>assert_equals( exp = 3 act = lt_error[ 1 ]-row ).
  ENDMETHOD.

  METHOD flags_duplicate_new_rows.
    DATA(lo_cut) = create_cut( ).
    DATA(lt_memo) = lo_cut->read( ).
    APPEND VALUE #( werks = c_plant_a matnr = 'TM-C' ) TO lt_memo.
    APPEND VALUE #( werks = c_plant_a matnr = 'TM-C' ) TO lt_memo.

    DATA(lt_error) = lo_cut->validate( lt_memo ).

    " 먼저 나온 줄은 두고 뒤에 나온 줄을 짚는다
    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_error ) ).
    cl_abap_unit_assert=>assert_equals( exp = 5 act = lt_error[ 1 ]-row ).
  ENDMETHOD.

  METHOD checks_date_only_when_changed.
    DATA(lo_cut) = create_cut( ).
    DATA(lt_memo) = lo_cut->read( ).

    " 종료일이 지난 채 저장돼 있던 줄은 손대지 않았으면 걸리지 않는다
    cl_abap_unit_assert=>assert_initial( lo_cut->validate( lt_memo ) ).

    lt_memo[ 1 ]-datbi = sy-datum - 1.
    DATA(lt_error) = lo_cut->validate( lt_memo ).

    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_error ) ).
    cl_abap_unit_assert=>assert_equals( exp = 1              act = lt_error[ 1 ]-row ).
    cl_abap_unit_assert=>assert_equals( exp = gc_field-datbi act = lt_error[ 1 ]-fieldname ).

    lt_memo[ 1 ]-datbi = sy-datum.
    cl_abap_unit_assert=>assert_initial( lo_cut->validate( lt_memo ) ).
  ENDMETHOD.

  METHOD detects_changes.
    DATA(lo_cut) = create_cut( ).
    DATA(lt_read) = lo_cut->read( ).

    cl_abap_unit_assert=>assert_false( lo_cut->has_changes( lt_read ) ).

    DATA(lt_changed) = lt_read.
    lt_changed[ 1 ]-remark = 'Changed'.
    cl_abap_unit_assert=>assert_true( lo_cut->has_changes( lt_changed ) ).

    DATA(lt_deleted) = lt_read.
    DELETE lt_deleted INDEX 2.
    cl_abap_unit_assert=>assert_true( lo_cut->has_changes( lt_deleted ) ).

    DATA(lt_added) = lt_read.
    APPEND VALUE #( werks = c_plant_a matnr = 'TM-C' ) TO lt_added.
    cl_abap_unit_assert=>assert_true( lo_cut->has_changes( lt_added ) ).

    " 표시용 필드만 달라진 것은 변경이 아니다
    DATA(lt_text_only) = lt_read.
    lt_text_only[ 1 ]-maktx = 'Other text'.
    cl_abap_unit_assert=>assert_false( lo_cut->has_changes( lt_text_only ) ).
  ENDMETHOD.

  METHOD saves_insert_update_delete.
    DATA(lo_cut) = create_cut( ).
    DATA(lt_memo) = lo_cut->read( ).

    lt_memo[ 1 ]-menge = 99.                                     " 플랜트 A, TM-A 변경
    DELETE lt_memo INDEX 3.                                      " 플랜트 B, TM-A 삭제
    APPEND VALUE #( werks = c_plant_a matnr = 'TM-C' menge = 7 meins = 'EA' ) TO lt_memo.

    DATA(ls_result) = lo_cut->save( CHANGING ct_memo = lt_memo ).

    cl_abap_unit_assert=>assert_false( ls_result-failed ).
    cl_abap_unit_assert=>assert_equals( exp = 1 act = ls_result-inserted ).
    cl_abap_unit_assert=>assert_equals( exp = 1 act = ls_result-updated ).
    cl_abap_unit_assert=>assert_equals( exp = 1 act = ls_result-deleted ).

    DATA(lt_db) = stored_rows( ).
    cl_abap_unit_assert=>assert_equals( exp = 3 act = lines( lt_db ) ).
    cl_abap_unit_assert=>assert_false( xsdbool( line_exists( lt_db[ werks = c_plant_b ] ) ) ).

    " 변경한 줄: 생성 정보는 그대로 남고 변경 정보가 들어간다
    DATA(ls_updated) = lt_db[ werks = c_plant_a matnr = 'TM-A' ].
    cl_abap_unit_assert=>assert_equals( exp = 99        act = ls_updated-menge ).
    cl_abap_unit_assert=>assert_equals( exp = c_creator act = ls_updated-ernam ).
    cl_abap_unit_assert=>assert_equals( exp = c_created act = ls_updated-erdat ).
    cl_abap_unit_assert=>assert_equals( exp = sy-uname  act = ls_updated-aenam ).
    cl_abap_unit_assert=>assert_equals( exp = sy-datum  act = ls_updated-aedat ).

    " 손대지 않은 줄은 그대로다
    DATA(ls_untouched) = lt_db[ werks = c_plant_a matnr = 'TM-B' ].
    cl_abap_unit_assert=>assert_initial( ls_untouched-aenam ).

    " 추가한 줄: 생성 정보가 들어간다
    DATA(ls_inserted) = lt_db[ werks = c_plant_a matnr = 'TM-C' ].
    cl_abap_unit_assert=>assert_equals( exp = 7        act = ls_inserted-menge ).
    cl_abap_unit_assert=>assert_equals( exp = sy-uname act = ls_inserted-ernam ).
    cl_abap_unit_assert=>assert_equals( exp = sy-datum act = ls_inserted-erdat ).

    " 화면으로 돌려준 줄에도 관리 필드가 있고, 저장한 상태가 새 기준이 된다
    cl_abap_unit_assert=>assert_equals( exp = sy-uname act = lt_memo[ 1 ]-aenam ).
    cl_abap_unit_assert=>assert_equals( exp = sy-uname act = lt_memo[ 3 ]-ernam ).
    cl_abap_unit_assert=>assert_false( lo_cut->has_changes( lt_memo ) ).
  ENDMETHOD.

  METHOD fails_when_key_added_meanwhile.
    " 읽을 때는 없던 키를 저장 전에 남이 먼저 넣은 경우
    DATA lt_other TYPE STANDARD TABLE OF zmzct_matmemo WITH EMPTY KEY.

    DATA(lo_cut) = create_cut( ).
    DATA(lt_memo) = lo_cut->read( ).

    lt_other = VALUE #( ( werks = c_plant_a matnr = 'TM-C' remark = 'By someone else' ) ).
    go_sql->insert_test_data( lt_other ).                 "#EC CI_FLDEXT_OK[2215424]

    APPEND VALUE #( werks = c_plant_a matnr = 'TM-C' remark = 'Mine' ) TO lt_memo.
    DATA(ls_result) = lo_cut->save( CHANGING ct_memo = lt_memo ).

    cl_abap_unit_assert=>assert_true( ls_result-failed ).

    DATA(lt_db) = stored_rows( ).
    cl_abap_unit_assert=>assert_equals( exp = 'By someone else'
                                        act = lt_db[ werks = c_plant_a matnr = 'TM-C' ]-remark ).
  ENDMETHOD.
ENDCLASS.
