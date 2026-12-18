*&---------------------------------------------------------------------*
*& Include ZMZCR_ALV_OOTST : 단위 테스트
*&---------------------------------------------------------------------*
*& 조회 클래스(lcl_data)를 시험한다. 테이블을 테스트용 대역으로 바꿔 끼우므로
*& 시스템에 있는 실제 자료와 무관하게 같은 결과가 나온다.
*& 실행: 프로그램을 열고 Ctrl+Shift+F10 (SE38, ADT 모두)
*&---------------------------------------------------------------------*

*----------------------------------------------------------------------*
* ltd_data : 권한 점검 결과를 테스트가 정하는 대역
*----------------------------------------------------------------------*
CLASS ltd_data DEFINITION INHERITING FROM lcl_data FOR TESTING.
  PUBLIC SECTION.
    DATA mt_denied_plants TYPE RANGE OF marc-werks.

  PROTECTED SECTION.
    METHODS is_authorized REDEFINITION.
ENDCLASS.

CLASS ltd_data IMPLEMENTATION.
  METHOD is_authorized.
    rv_authorized = xsdbool( mt_denied_plants IS INITIAL OR iv_werks NOT IN mt_denied_plants ).
  ENDMETHOD.
ENDCLASS.

*----------------------------------------------------------------------*
* ltcl_data : lcl_data 시험
*----------------------------------------------------------------------*
CLASS ltcl_data DEFINITION FINAL FOR TESTING DURATION SHORT RISK LEVEL HARMLESS.
  PRIVATE SECTION.
    CONSTANTS:
      c_plant_a TYPE marc-werks VALUE 'T001',
      c_plant_b TYPE marc-werks VALUE 'T002'.

    CLASS-DATA go_sql TYPE REF TO if_osql_test_environment.

    CLASS-METHODS:
      class_setup,
      class_teardown.

    METHODS:
      setup,
      create_cut
        IMPORTING is_selection  TYPE gty_s_selection OPTIONAL
        RETURNING VALUE(ro_cut) TYPE REF TO ltd_data,

      reads_joined_fields_sorted  FOR TESTING,
      keeps_material_without_text FOR TESTING,
      excludes_deleted_on_request FOR TESTING,
      applies_selection           FOR TESTING,
      drops_unauthorized_plants   FOR TESTING,
      reads_units_of_one_material FOR TESTING.
ENDCLASS.

CLASS ltcl_data IMPLEMENTATION.
  METHOD class_setup.
    go_sql = cl_osql_test_environment=>create(
               i_dependency_list = VALUE #( ( 'MARC' ) ( 'MARA' ) ( 'T001W' ) ( 'MAKT' ) ( 'MARM' ) ) ).
  ENDMETHOD.

  METHOD class_teardown.
    go_sql->destroy( ).
  ENDMETHOD.

  METHOD setup.
    DATA: lt_mara  TYPE STANDARD TABLE OF mara  WITH EMPTY KEY,
          lt_marc  TYPE STANDARD TABLE OF marc  WITH EMPTY KEY,
          lt_t001w TYPE STANDARD TABLE OF t001w WITH EMPTY KEY,
          lt_makt  TYPE STANDARD TABLE OF makt  WITH EMPTY KEY,
          lt_marm  TYPE STANDARD TABLE OF marm  WITH EMPTY KEY.

    go_sql->clear_doubles( ).

    lt_mara = VALUE #( ( matnr = 'TM-A' mtart = 'FERT' matkl = 'G1' meins = 'EA' )
                       ( matnr = 'TM-B' mtart = 'ROH'  matkl = 'G2' meins = 'KG' )
                       ( matnr = 'TM-C' mtart = 'FERT' matkl = 'G1' meins = 'EA' ) ).

    " 일부러 정렬 순서와 다르게 넣는다. TM-C 는 삭제 표시가 있다
    lt_marc = VALUE #( ( matnr = 'TM-B' werks = c_plant_b dismm = 'PD' )
                       ( matnr = 'TM-C' werks = c_plant_a dismm = 'PD' lvorm = abap_true )
                       ( matnr = 'TM-B' werks = c_plant_a dismm = 'PD' )
                       ( matnr = 'TM-A' werks = c_plant_a dismm = 'ND' dispo = '001' ekgrp = '001'
                         eisbe = 10 minbe = 5 plifz = 3 ) ).

    lt_t001w = VALUE #( ( werks = c_plant_a name1 = 'Test Plant A' )
                        ( werks = c_plant_b name1 = 'Test Plant B' ) ).

    " TM-B 는 로그온 언어의 자재 내역이 없다
    lt_makt = VALUE #( ( matnr = 'TM-A' spras = sy-langu maktx = 'Test material A' )
                       ( matnr = 'TM-C' spras = sy-langu maktx = 'Test material C' ) ).

    lt_marm = VALUE #( ( matnr = 'TM-A' meinh = 'PAL' umrez = 100 umren = 1 )
                       ( matnr = 'TM-A' meinh = 'EA'  umrez = 1   umren = 1 )
                       ( matnr = 'TM-B' meinh = 'KG'  umrez = 1   umren = 1 ) ).

    " 자재 번호가 든 테이블을 일반 타입 파라미터에 넘기면 필드 길이 점검이 알림을 낸다.
    " 테이블 타입 그대로 넘기므로 문제없다
    go_sql->insert_test_data( lt_mara ).                  "#EC CI_FLDEXT_OK[2215424]
    go_sql->insert_test_data( lt_marc ).                  "#EC CI_FLDEXT_OK[2215424]
    go_sql->insert_test_data( lt_t001w ).
    go_sql->insert_test_data( lt_makt ).                  "#EC CI_FLDEXT_OK[2215424]
    go_sql->insert_test_data( lt_marm ).                  "#EC CI_FLDEXT_OK[2215424]
  ENDMETHOD.

  METHOD create_cut.
    ro_cut = NEW #( is_selection ).
  ENDMETHOD.

  METHOD reads_joined_fields_sorted.
    DATA lv_excluded TYPE abap_bool.

    DATA(lt_act) = create_cut( )->read( IMPORTING ev_plants_excluded = lv_excluded ).

    cl_abap_unit_assert=>assert_equals( exp = 4 act = lines( lt_act ) ).
    cl_abap_unit_assert=>assert_false( lv_excluded ).

    " 플랜트, 자재 순으로 정렬되고 네 테이블의 필드가 한 줄에 모인다
    cl_abap_unit_assert=>assert_equals(
      exp = VALUE gty_s_disp( werks = c_plant_a  werks_name = 'Test Plant A'
                              matnr = 'TM-A'     maktx      = 'Test material A'
                              mtart = 'FERT'     matkl      = 'G1'
                              dismm = 'ND'       dispo      = '001'
                              ekgrp = '001'      eisbe      = 10
                              minbe = 5          meins      = 'EA'
                              plifz = 3 )
      act = lt_act[ 1 ] ).
    cl_abap_unit_assert=>assert_equals( exp = 'TM-B'    act = lt_act[ 2 ]-matnr ).
    cl_abap_unit_assert=>assert_equals( exp = 'TM-C'    act = lt_act[ 3 ]-matnr ).
    cl_abap_unit_assert=>assert_equals( exp = c_plant_b act = lt_act[ 4 ]-werks ).
  ENDMETHOD.

  METHOD keeps_material_without_text.
    DATA(lt_act) = create_cut( )->read( ).

    " 자재 내역이 없어도 줄은 남고 내역만 빈다 (LEFT OUTER JOIN)
    DATA(ls_act) = VALUE #( lt_act[ werks = c_plant_a matnr = 'TM-B' ] OPTIONAL ).
    cl_abap_unit_assert=>assert_equals( exp = 'ROH' act = ls_act-mtart ).
    cl_abap_unit_assert=>assert_initial( ls_act-maktx ).
  ENDMETHOD.

  METHOD excludes_deleted_on_request.
    DATA(lt_act) = create_cut( VALUE #( no_deleted = abap_true ) )->read( ).

    cl_abap_unit_assert=>assert_equals( exp = 3 act = lines( lt_act ) ).
    cl_abap_unit_assert=>assert_false( xsdbool( line_exists( lt_act[ matnr = 'TM-C' ] ) ) ).
  ENDMETHOD.

  METHOD applies_selection.
    DATA(lt_act) = create_cut( VALUE #(
                     werks = VALUE #( ( sign = 'I' option = 'EQ' low = c_plant_a ) )
                     mtart = VALUE #( ( sign = 'I' option = 'EQ' low = 'ROH' ) ) ) )->read( ).

    cl_abap_unit_assert=>assert_equals( exp = 1 act = lines( lt_act ) ).
    cl_abap_unit_assert=>assert_equals( exp = 'TM-B' act = lt_act[ 1 ]-matnr ).
  ENDMETHOD.

  METHOD drops_unauthorized_plants.
    DATA lv_excluded TYPE abap_bool.

    DATA(lo_cut) = create_cut( ).
    lo_cut->mt_denied_plants = VALUE #( ( sign = 'I' option = 'EQ' low = c_plant_b ) ).

    DATA(lt_act) = lo_cut->read( IMPORTING ev_plants_excluded = lv_excluded ).

    cl_abap_unit_assert=>assert_equals( exp = 3 act = lines( lt_act ) ).
    cl_abap_unit_assert=>assert_false( xsdbool( line_exists( lt_act[ werks = c_plant_b ] ) ) ).
    cl_abap_unit_assert=>assert_true( lv_excluded ).
  ENDMETHOD.

  METHOD reads_units_of_one_material.
    DATA(lt_act) = create_cut( )->read_units( 'TM-A' ).

    " 다른 자재의 단위는 빼고 단위 순으로 정렬
    cl_abap_unit_assert=>assert_equals( exp = 2 act = lines( lt_act ) ).
    cl_abap_unit_assert=>assert_equals( exp = 'EA'  act = lt_act[ 1 ]-meinh ).
    cl_abap_unit_assert=>assert_equals( exp = 100   act = lt_act[ 2 ]-umrez ).
  ENDMETHOD.
ENDCLASS.
