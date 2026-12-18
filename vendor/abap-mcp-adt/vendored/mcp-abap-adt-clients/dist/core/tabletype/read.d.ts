/**
 * TableType read operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IReadOptions } from '../shared/types';
/**
 * Get ABAP table type metadata (without source code)
 */
export declare function getTableTypeMetadata(connection: IAbapConnection, tableTypeName: string, options?: IReadOptions, logger?: ILogger): Promise<AxiosResponse>;
/**
 * Get ABAP table type source code (DDL)
 */
export declare function getTableTypeSource(connection: IAbapConnection, tableTypeName: string, version?: 'active' | 'inactive', options?: IReadOptions, logger?: ILogger): Promise<AxiosResponse>;
/**
 * Get ABAP table type (source code by default for backward compatibility)
 * @deprecated Use getTableTypeSource() or getTableTypeMetadata() instead
 */
export declare function getTableType(connection: IAbapConnection, tableTypeName: string): Promise<AxiosResponse>;
/**
 * Get transport request for ABAP table type
 * @param connection - SAP connection
 * @param tableTypeName - Table type name
 * @returns Transport request information
 */
export declare function getTableTypeTransport(connection: IAbapConnection, tableTypeName: string, options?: IReadOptions): Promise<AxiosResponse>;
//# sourceMappingURL=read.d.ts.map