/**
 * Domain delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IDeleteDomainParams } from './types';
/**
 * Low-level: Check if domain can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteDomainParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete domain
 */
export declare function deleteDomain(connection: IAbapConnection, params: IDeleteDomainParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map