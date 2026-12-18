/**
 * Table module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateTableParams {
    table_name: string;
    package_name: string;
    transport_request?: string;
    ddl_code?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateTableParams {
    table_name: string;
    ddl_code: string;
    transport_request?: string;
    activate?: boolean;
}
export interface IDeleteTableParams {
    table_name: string;
    transport_request?: string;
}
export interface ITableConfig {
    tableName: string;
    packageName?: string;
    transportRequest?: string;
    ddlCode?: string;
    description?: string;
}
export interface ITableState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map