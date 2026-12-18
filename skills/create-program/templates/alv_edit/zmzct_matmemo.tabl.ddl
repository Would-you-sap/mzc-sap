@EndUserText.label : 'ALV edit template: material memo per plant'
@AbapCatalog.enhancement.category : #NOT_EXTENSIBLE
@AbapCatalog.tableCategory : #TRANSPARENT
@AbapCatalog.deliveryClass : #A
@AbapCatalog.dataMaintenance : #RESTRICTED
define table zmzct_matmemo {

  key mandt : mandt not null;
  key werks : werks_d not null;
  key matnr : matnr not null;
  @Semantics.quantity.unitOfMeasure : 'zmzct_matmemo.meins'
  menge     : menge_d;
  meins     : meins;
  datbi     : datbi;
  remark    : text60;
  ernam     : ernam;
  erdat     : erdat;
  aenam     : aenam;
  aedat     : aedat;

}
