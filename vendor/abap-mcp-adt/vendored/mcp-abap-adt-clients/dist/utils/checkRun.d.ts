/**
 * Shared check run utilities
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
interface CheckMessage {
    type: string;
    text: string;
    line: string;
    href: string;
    code?: string;
    msgId?: string;
    msgNo?: string;
}
/**
 * Get ADT URI for object type
 */
export declare function getObjectUri(objectType: string, objectName: string): string;
/**
 * Build check run XML payload
 */
/**
 * Build XML body for checkRun request (checks code already in SAP system)
 *
 * Format: Simple URI + version
 * - version="inactive": Checks saved but not activated code
 * - version="active": Checks activated code
 *
 * SAP reads the code from system itself.
 */
export declare function buildCheckRunXml(objectUri: string, version?: string): string;
/**
 * Build XML body for checkRun request with source code (live validation)
 *
 * Used for checking code that hasn't been saved to SAP yet.
 * SAP will validate the provided source code instead of reading from system.
 *
 * @param objectUri - ADT URI of the object (e.g., /sap/bc/adt/oo/classes/zcl_test)
 * @param sourceCode - Source code to validate
 * @param version - 'active' or 'inactive' (typically 'active' for live validation)
 */
export declare function buildCheckRunXmlWithSource(objectUri: string, sourceCode: string, version?: string, artifactContentType?: string): string;
/**
 * Parse check run response
 */
export declare function parseCheckRunResponse(response: AxiosResponse): {
    success: boolean;
    status: string;
    message: string;
    errors: CheckMessage[];
    warnings: CheckMessage[];
    info: CheckMessage[];
    total_messages: number;
    has_errors: boolean;
    has_warnings: boolean;
};
/**
 * Run check run for any object type
 */
export declare function runCheckRun(connection: IAbapConnection, objectType: string, objectName: string, version?: string, reporter?: string, sourceCode?: string, artifactContentType?: string): Promise<AxiosResponse>;
/**
 * Run a check on an object with unsaved source code (live validation).
 *
 * This function validates source code that hasn't been saved to SAP yet,
 * similar to real-time validation in Eclipse ADT editor during typing.
 *
 * @param connection - The ABAP connection
 * @param objectType - Type of object (e.g., 'class', 'program')
 * @param objectName - Name of the object
 * @param sourceCode - The source code to validate
 * @param version - Version to validate against ('active' or 'inactive')
 * @param reporter - Reporter type for check results
 * @param sessionId - Optional session ID for session-based requests
 * @returns Promise resolving to AxiosResponse with check results
 */
export declare function runCheckRunWithSource(connection: IAbapConnection, objectType: string, objectName: string, sourceCode: string, version?: string, reporter?: string, artifactContentType?: string): Promise<AxiosResponse>;
export {};
//# sourceMappingURL=checkRun.d.ts.map