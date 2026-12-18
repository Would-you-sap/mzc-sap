/**
 * Structure module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface IStructureField {
    name: string;
    data_type?: string;
    length?: number;
    decimals?: number;
    domain?: string;
    data_element?: string;
    structure_ref?: string;
    table_ref?: string;
    description?: string;
}
export interface IStructureInclude {
    name: string;
    suffix?: string;
}
export interface ICreateStructureParams {
    structureName: string;
    description: string;
    packageName: string;
    transportRequest?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateStructureParams {
    structureName: string;
    ddlCode: string;
    transportRequest?: string;
}
export interface IDeleteStructureParams {
    structure_name: string;
    transport_request?: string;
}
export interface IStructureConfig {
    structureName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    ddlCode?: string;
    fields?: IStructureField[];
    includes?: IStructureInclude[];
    onLock?: (lockHandle: string) => void;
}
export interface IStructureState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map