/**
 * Enhancement delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import { type IDeleteEnhancementParams } from './types';
/**
 * Low-level: Check if enhancement can be deleted (deletion check)
 *
 * @param connection - SAP connection
 * @param params - Delete parameters
 * @returns Axios response with deletion check result
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteEnhancementParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete enhancement using ADT deletion API
 *
 * @param connection - SAP connection
 * @param params - Delete parameters
 * @returns Axios response with deletion result
 */
export declare function deleteEnhancement(connection: IAbapConnection, params: IDeleteEnhancementParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map