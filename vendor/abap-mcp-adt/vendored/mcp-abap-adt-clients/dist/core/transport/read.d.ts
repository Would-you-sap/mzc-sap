/**
 * Transport read operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Get ABAP transport request
 */
export declare function getTransport(connection: IAbapConnection, transportNumber: string): Promise<AxiosResponse>;
//# sourceMappingURL=read.d.ts.map