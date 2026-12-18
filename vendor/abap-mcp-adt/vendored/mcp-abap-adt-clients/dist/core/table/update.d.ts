/**
 * Table update operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IUpdateTableParams } from './types';
/**
 * Update table using existing lock/session (Builder workflow)
 */
export declare function updateTable(connection: IAbapConnection, params: IUpdateTableParams, lockHandle: string): Promise<AxiosResponse>;
//# sourceMappingURL=update.d.ts.map