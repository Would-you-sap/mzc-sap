/**
 * View lock operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Lock DDLS for modification
 */
export declare function lockDDLS(connection: IAbapConnection, viewName: string): Promise<string>;
/**
 * Lock DDLS for editing (for update)
 */
export declare function lockDDLSForUpdate(connection: IAbapConnection, viewName: string): Promise<{
    response: AxiosResponse;
    lockHandle: string;
    corrNr?: string;
}>;
//# sourceMappingURL=lock.d.ts.map