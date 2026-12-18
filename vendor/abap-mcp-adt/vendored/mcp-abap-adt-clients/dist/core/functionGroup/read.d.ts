/**
 * FunctionGroup read operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IReadOptions } from '../shared/types';
/**
 * Get ABAP function group
 */
export declare function getFunctionGroup(connection: IAbapConnection, functionGroupName: string, options?: IReadOptions): Promise<AxiosResponse>;
/**
 * Get transport request for ABAP function group
 * @param connection - SAP connection
 * @param functionGroupName - Function group name
 * @returns Transport request information
 */
export declare function getFunctionGroupTransport(connection: IAbapConnection, functionGroupName: string, options?: IReadOptions): Promise<AxiosResponse>;
//# sourceMappingURL=read.d.ts.map