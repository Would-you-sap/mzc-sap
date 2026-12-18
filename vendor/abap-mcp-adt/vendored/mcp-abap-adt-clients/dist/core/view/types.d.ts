/**
 * View module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateViewParams {
    view_name: string;
    ddl_source?: string;
    package_name: string;
    transport_request?: string;
    description?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateViewSourceParams {
    view_name: string;
    ddl_source: string;
    activate?: boolean;
    lock_handle?: string;
    transport_request?: string;
}
export interface IDeleteViewParams {
    view_name: string;
    transport_request?: string;
}
export interface IViewConfig {
    viewName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    ddlSource?: string;
    sessionId?: string;
    onLock?: (lockHandle: string) => void;
}
export interface IViewState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map