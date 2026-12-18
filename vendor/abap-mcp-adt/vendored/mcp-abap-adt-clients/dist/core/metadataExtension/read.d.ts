/**
 * Read Metadata Extension (DDLX)
 *
 * Endpoint: GET /sap/bc/adt/ddic/ddlx/sources/{name}
 * Source: GET /sap/bc/adt/ddic/ddlx/sources/{name}/source/main
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IReadOptions } from '../shared/types';
/**
 * Read metadata extension metadata
 *
 * @param connection - ABAP connection instance
 * @param name - Metadata extension name (e.g., 'ZOK_C_CDS_TEST_0001')
 * @returns Axios response with metadata extension metadata
 *
 * @example
 * ```typescript
 * const metadata = await readMetadataExtension(connection, 'ZOK_C_CDS_TEST_0001');
 * ```
 */
export declare function readMetadataExtension(connection: IAbapConnection, name: string, options?: IReadOptions, logger?: ILogger): Promise<AxiosResponse>;
/**
 * Read metadata extension source code
 *
 * @param connection - ABAP connection instance
 * @param name - Metadata extension name (e.g., 'ZOK_C_CDS_TEST_0001')
 * @param version - Version to read ('active' or 'inactive', default 'active')
 * @returns Axios response with source code as string
 *
 * @example
 * ```typescript
 * const response = await readMetadataExtensionSource(connection, 'ZOK_C_CDS_TEST_0001');
 * const sourceCode = response.data;
 * ```
 */
export declare function readMetadataExtensionSource(connection: IAbapConnection, name: string, version?: 'active' | 'inactive', options?: IReadOptions, logger?: ILogger): Promise<AxiosResponse>;
/**
 * Get transport request for ABAP metadata extension
 * @param connection - SAP connection
 * @param name - Metadata extension name
 * @returns Transport request information
 */
export declare function getMetadataExtensionTransport(connection: IAbapConnection, name: string, options?: IReadOptions): Promise<AxiosResponse>;
//# sourceMappingURL=read.d.ts.map