/**
 * Data Element validation
 * Uses ADT validation endpoint: /sap/bc/adt/ddic/dataelements/validation
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Validate data element name
 * Returns raw response from ADT - consumer decides how to interpret it
 *
 * Endpoint: POST /sap/bc/adt/ddic/dataelements/validation
 *
 * Response format:
 * - Success: <SEVERITY>OK</SEVERITY>
 * - Error: <SEVERITY>ERROR</SEVERITY> with <SHORT_TEXT> message
 */
export declare function validateDataElementName(connection: IAbapConnection, dataElementName: string, packageName?: string, description?: string): Promise<AxiosResponse>;
//# sourceMappingURL=validation.d.ts.map