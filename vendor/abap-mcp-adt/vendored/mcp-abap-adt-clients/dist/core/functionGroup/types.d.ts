/**
 * FunctionGroup module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateFunctionGroupParams {
    functionGroupName: string;
    description: string;
    packageName: string;
    transportRequest?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateFunctionGroupParams {
    function_group_name: string;
    description?: string;
    transport_request?: string;
    lock_handle?: string;
}
export interface IDeleteFunctionGroupParams {
    function_group_name: string;
    transport_request?: string;
}
export interface IFunctionGroupConfig {
    functionGroupName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    masterSystem?: string;
    responsible?: string;
    sessionId?: string;
    onLock?: (lockHandle: string) => void;
}
export interface IFunctionGroupState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map