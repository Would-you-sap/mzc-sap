/**
 * TableType unlock operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Unlock the table type after DDL content is added
 * Must use same session and lock handle from lock operation
 */
export declare function unlockTableType(connection: IAbapConnection, tableTypeName: string, lockHandle: string): Promise<AxiosResponse>;
/**
 * Delete table type lock (cleanup)
 */
export declare function deleteTableTypeLock(connection: IAbapConnection, tableTypeName: string): Promise<AxiosResponse>;
//# sourceMappingURL=unlock.d.ts.map