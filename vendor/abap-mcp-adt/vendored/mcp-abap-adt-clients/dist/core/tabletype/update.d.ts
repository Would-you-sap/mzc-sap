/**
 * TableType update operations
 *
 * Uses read-modify-write pattern: GET current XML → patch fields → PUT.
 * This preserves all SAP-managed fields (valueHelps, etc.)
 * that would be lost if XML were built from scratch.
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IUpdateTableTypeParams } from './types';
/**
 * Update table type using existing lock/session (read-modify-write pattern)
 */
export declare function updateTableType(connection: IAbapConnection, params: IUpdateTableTypeParams, lockHandle: string, logger?: ILogger): Promise<AxiosResponse>;
//# sourceMappingURL=update.d.ts.map