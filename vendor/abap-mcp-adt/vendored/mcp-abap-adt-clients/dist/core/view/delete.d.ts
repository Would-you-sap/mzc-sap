/**
 * View delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IDeleteViewParams } from './types';
/**
 * Low-level: Check if view can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteViewParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete view (DDLS)
 */
export declare function deleteView(connection: IAbapConnection, params: IDeleteViewParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map