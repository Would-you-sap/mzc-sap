/**
 * TableType delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IDeleteTableTypeParams } from './types';
/**
 * Low-level: Check if table type can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteTableTypeParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete table type
 */
export declare function deleteTableType(connection: IAbapConnection, params: IDeleteTableTypeParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map