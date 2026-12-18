import type { IAdtObjectState, IAdtResponse } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateAccessControlParams {
    access_control_name: string;
    description?: string;
    package_name: string;
    transport_request?: string;
    source_code?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateAccessControlParams {
    access_control_name: string;
    source_code: string;
    transport_request?: string;
}
export interface IDeleteAccessControlParams {
    access_control_name: string;
    transport_request?: string;
}
export interface IAccessControlConfig {
    accessControlName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    sourceCode?: string;
}
export interface IAccessControlState extends IAdtObjectState {
    readSourceResult?: IAdtResponse;
}
//# sourceMappingURL=types.d.ts.map