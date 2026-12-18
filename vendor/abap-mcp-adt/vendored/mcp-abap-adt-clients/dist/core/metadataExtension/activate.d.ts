/**
 * Activate Metadata Extension (DDLX)
 *
 * Endpoint: POST /sap/bc/adt/activation?method=activate&preauditRequested=true
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate a metadata extension
 *
 * @param connection - ABAP connection instance
 * @param name - Metadata extension name (e.g., 'ZOK_C_CDS_TEST_0001')
 * @param sessionId - Session ID for request tracking
 * @param preaudit - Request pre-audit before activation (default: true)
 * @returns Axios response with activation result
 *
 * @example
 * ```typescript
 * await activateMetadataExtension(connection, 'ZOK_C_CDS_TEST_0001', sessionId);
 * ```
 */
export declare function activateMetadataExtension(connection: IAbapConnection, name: string, preaudit?: boolean): Promise<AxiosResponse>;
//# sourceMappingURL=activate.d.ts.map