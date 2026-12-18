/**
 * Interface delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IDeleteInterfaceParams } from './types';
/**
 * Low-level: Check if interface can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteInterfaceParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete interface
 */
export declare function deleteInterface(connection: IAbapConnection, params: IDeleteInterfaceParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map