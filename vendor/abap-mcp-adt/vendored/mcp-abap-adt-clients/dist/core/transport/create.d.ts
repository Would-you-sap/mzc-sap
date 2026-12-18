/**
 * Transport create operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ICreateTransportParams } from './types';
/**
 * Create ABAP transport request
 */
export declare function createTransport(connection: IAbapConnection, params: ICreateTransportParams): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map