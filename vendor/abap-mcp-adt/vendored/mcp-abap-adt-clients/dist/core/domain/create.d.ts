/**
 * Domain create operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ICreateDomainParams } from './types';
/**
 * Create empty domain (initial POST to register the name)
 * Low-level function - creates domain without locking
 *
 * NOTE: Requires stateful session mode enabled via connection.setSessionType("stateful")
 */
export declare function create(connection: IAbapConnection, args: ICreateDomainParams): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map