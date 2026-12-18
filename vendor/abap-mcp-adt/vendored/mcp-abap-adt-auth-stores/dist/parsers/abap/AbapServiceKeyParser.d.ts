/**
 * ABAP Service Key Parser
 *
 * Parses standard ABAP service key format with nested uaa object:
 * {
 *   "uaa": {
 *     "url": "...",
 *     "clientid": "...",
 *     "clientsecret": "..."
 *   },
 *   "abap": {
 *     "url": "...",
 *     "client": "..."
 *   },
 *   ...
 * }
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Parser for standard ABAP service key format
 */
export declare class AbapServiceKeyParser {
    private log?;
    /**
     * Create a new AbapServiceKeyParser instance
     * @param log Optional logger for logging operations
     */
    constructor(log?: ILogger);
    /**
     * Check if this parser can handle the given raw service key data
     * @param rawData Raw JSON data from service key file
     * @returns true if data has nested uaa object, false otherwise
     */
    canParse(rawData: unknown): boolean;
    /**
     * Parse raw service key data
     * @param rawData Raw JSON data from service key file
     * @returns Parsed service key object
     * @throws Error if data cannot be parsed or is invalid
     */
    parse(rawData: unknown): unknown;
}
