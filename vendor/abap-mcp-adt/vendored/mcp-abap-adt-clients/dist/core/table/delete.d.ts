/**
 * Table delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IDeleteTableParams } from './types';
/**
 * Low-level: Check if table can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteTableParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete table
 */
export declare function deleteTable(connection: IAbapConnection, params: IDeleteTableParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map