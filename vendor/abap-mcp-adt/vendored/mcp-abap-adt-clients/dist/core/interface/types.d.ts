/**
 * Interface module type definitions
 */
import type { IAdtObjectConfig, IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateInterfaceParams {
    interfaceName: string;
    description: string;
    packageName: string;
    transportRequest?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateInterfaceSourceParams {
    interface_name: string;
    source_code: string;
    activate?: boolean;
}
export interface IDeleteInterfaceParams {
    interface_name: string;
    transport_request?: string;
}
export interface IInterfaceConfig extends IAdtObjectConfig {
    interfaceName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    sourceCode?: string;
    sessionId?: string;
    onLock?: (lockHandle: string) => void;
}
export interface IInterfaceState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map