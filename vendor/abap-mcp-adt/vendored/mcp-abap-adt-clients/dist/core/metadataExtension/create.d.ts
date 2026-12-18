/**
 * Create Metadata Extension (DDLX)
 *
 * Endpoint: POST /sap/bc/adt/ddic/ddlx/sources
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IMetadataExtensionCreateParams } from './types';
/**
 * Create a new metadata extension (DDLX)
 *
 * @param connection - ABAP connection instance
 * @param params - Creation parameters
 * @param sessionId - Session ID for request tracking
 * @returns Axios response with created metadata extension details
 *
 * @example
 * ```typescript
 * const response = await createMetadataExtension(connection, {
 *   name: 'ZOK_C_CDS_TEST_0001',
 *   description: 'First metadata extension',
 *   packageName: 'ZOK_TEST_000222',
 *   transportRequest: 'TRLK900123'
 * }, sessionId);
 * ```
 */
export declare function createMetadataExtension(connection: IAbapConnection, params: IMetadataExtensionCreateParams): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map