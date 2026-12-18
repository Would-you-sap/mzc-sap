/**
 * View create operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ICreateViewParams } from './types';
/**
 * Create ABAP view (CDS DDLS object)
 * Low-level: Only creates the DDLS object metadata, does NOT lock/upload/activate
 * For complete workflow, use AdtView
 */
export declare function createView(connection: IAbapConnection, params: ICreateViewParams): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map