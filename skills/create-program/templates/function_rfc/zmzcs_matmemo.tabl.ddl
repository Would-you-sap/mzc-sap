@EndUserText.label : 'RFC template: material memo line'
@AbapCatalog.enhancement.category : #NOT_EXTENSIBLE
define structure zmzcs_matmemo {

  werks  : werks_d;
  matnr  : matnr;
  @Semantics.quantity.unitOfMeasure : 'zmzcs_matmemo.meins'
  menge  : menge_d;
  meins  : meins;
  datbi  : datbi;
  remark : text60;
  ernam  : ernam;
  erdat  : erdat;
  aenam  : aenam;
  aedat  : aedat;

}
