/**
 * Transport module type definitions
 */
import type { IAdtObjectState, IAdtResponse } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateTransportParams {
    transport_type?: string;
    description: string;
    target_system?: string;
    owner?: string;
}
export interface IListTransportsParams {
    user: string;
    status?: string;
    date_range?: string;
    target_system?: string;
    request_type?: string;
}
export interface ITransportConfig {
    description: string;
    transportType?: 'workbench' | 'customizing';
    targetSystem?: string;
    owner?: string;
    transportNumber?: string;
}
export interface ITransportState extends IAdtObjectState {
    transportNumber?: string;
    taskNumber?: string;
    listResult?: IAdtResponse;
}
//# sourceMappingURL=types.d.ts.map