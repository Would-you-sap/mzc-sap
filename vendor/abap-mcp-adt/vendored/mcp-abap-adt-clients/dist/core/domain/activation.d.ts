/**
 * Domain activation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate domain
 * Makes domain active and usable in SAP system
 *
 * NOTE: Requires stateful session mode enabled via connection.setSessionType("stateful")
 */
export declare function activateDomain(connection: IAbapConnection, domainName: string): Promise<AxiosResponse>;
//# sourceMappingURL=activation.d.ts.map