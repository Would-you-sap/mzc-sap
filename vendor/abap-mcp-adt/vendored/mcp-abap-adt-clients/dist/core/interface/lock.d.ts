/**
 * Interface lock operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Lock interface for modification
 * Returns lock handle and transport number
 */
export declare function lockInterface(connection: IAbapConnection, interfaceName: string): Promise<{
    lockHandle: string;
    corrNr?: string;
}>;
/**
 * Lock interface for editing (for update)
 * Returns lock handle and transport number
 */
export declare function lockInterfaceForUpdate(connection: IAbapConnection, interfaceName: string, _sessionId: string): Promise<{
    response: AxiosResponse;
    lockHandle: string;
    corrNr?: string;
}>;
//# sourceMappingURL=lock.d.ts.map