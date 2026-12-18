/**
 * View unlock operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Unlock DDLS
 */
export declare function unlockDDLS(connection: IAbapConnection, viewName: string, lockHandle: string): Promise<AxiosResponse>;
//# sourceMappingURL=unlock.d.ts.map