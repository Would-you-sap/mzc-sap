/**
 * View update operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Update view DDL source code
 * Low-level: Only uploads DDL source with lock handle, does NOT lock/unlock/activate
 * For complete workflow, use AdtView
 */
export declare function updateView(connection: IAbapConnection, viewName: string, ddlSource: string, lockHandle: string, transportRequest?: string): Promise<AxiosResponse>;
//# sourceMappingURL=update.d.ts.map