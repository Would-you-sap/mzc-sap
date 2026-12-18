import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IDeleteAccessControlParams } from './types';
/**
 * Low-level: Check if access control can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteAccessControlParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete access control
 */
export declare function deleteAccessControl(connection: IAbapConnection, params: IDeleteAccessControlParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map