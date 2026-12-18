/**
 * Package unlock operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Unlock package
 * Must use same lock handle from lock operation
 *
 * NOTE: Caller should disable stateful session mode via connection.setSessionType("stateless")
 * after calling this function
 */
export declare function unlockPackage(connection: IAbapConnection, packageName: string, lockHandle: string): Promise<AxiosResponse>;
//# sourceMappingURL=unlock.d.ts.map