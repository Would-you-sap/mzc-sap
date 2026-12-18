/**
 * FunctionModule module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateFunctionModuleParams {
    functionGroupName: string;
    functionModuleName: string;
    description: string;
    transportRequest?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateFunctionModuleParams {
    functionGroupName: string;
    functionModuleName: string;
    lockHandle: string;
    sourceCode: string;
    transportRequest?: string;
}
export interface IDeleteFunctionModuleParams {
    function_module_name: string;
    function_group_name: string;
    transport_request?: string;
}
export interface IFunctionModuleConfig {
    functionGroupName: string;
    functionModuleName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    sourceCode?: string;
    masterSystem?: string;
    responsible?: string;
    onLock?: (lockHandle: string) => void;
}
export interface IFunctionModuleState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map