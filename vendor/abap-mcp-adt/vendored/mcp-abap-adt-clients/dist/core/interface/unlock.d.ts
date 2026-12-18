/**
 * Interface unlock operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Unlock interface
 * Must use same session and lock handle from lock operation
 */
export declare function unlockInterface(connection: IAbapConnection, interfaceName: string, lockHandle: string): Promise<AxiosResponse>;
//# sourceMappingURL=unlock.d.ts.map