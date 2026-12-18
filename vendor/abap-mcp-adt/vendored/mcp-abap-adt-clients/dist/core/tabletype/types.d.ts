/**
 * TableType module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateTableTypeParams {
    tabletype_name: string;
    package_name: string;
    description?: string;
    transport_request?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateTableTypeParams {
    tabletype_name: string;
    description?: string;
    row_type_name: string;
    row_type_kind?: 'dictionaryType' | 'predefinedAbapType' | 'refToPredefinedAbapType' | 'refToDictionaryType' | 'refToClassOrInterfaceType' | 'rangeTypeOnPredefinedType' | 'rangeTypeOnDataelement';
    access_type?: 'standard' | 'sorted' | 'hashed' | 'index' | 'notSpecified';
    primary_key_definition?: 'standard' | 'rowType' | 'keyComponents' | 'empty' | 'notSpecified';
    primary_key_kind?: 'unique' | 'nonUnique' | 'notSpecified';
    transport_request?: string;
    activate?: boolean;
}
export interface IDeleteTableTypeParams {
    tabletype_name: string;
    transport_request?: string;
}
export interface ITableTypeConfig {
    tableTypeName: string;
    packageName?: string;
    transportRequest?: string;
    rowTypeName?: string;
    rowTypeKind?: 'dictionaryType' | 'predefinedAbapType' | 'refToPredefinedAbapType' | 'refToDictionaryType' | 'refToClassOrInterfaceType' | 'rangeTypeOnPredefinedType' | 'rangeTypeOnDataelement';
    accessType?: 'standard' | 'sorted' | 'hashed' | 'index' | 'notSpecified';
    primaryKeyDefinition?: 'standard' | 'rowType' | 'keyComponents' | 'empty' | 'notSpecified';
    primaryKeyKind?: 'unique' | 'nonUnique' | 'notSpecified';
    description?: string;
}
export interface ITableTypeState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map