/**
 * DataElement delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IDeleteDataElementParams } from './types';
/**
 * Low-level: Check if data element can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteDataElementParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete data element
 */
export declare function deleteDataElement(connection: IAbapConnection, params: IDeleteDataElementParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map