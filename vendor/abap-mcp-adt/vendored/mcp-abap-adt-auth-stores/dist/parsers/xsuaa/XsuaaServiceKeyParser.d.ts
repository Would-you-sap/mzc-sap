/**
 * XSUAA Service Key Parser
 *
 * Parses direct XSUAA service key format from BTP (without nested uaa object):
 * {
 *   "url": "https://...authentication...hana.ondemand.com",
 *   "clientid": "...",
 *   "clientsecret": "...",
 *   "tenantmode": "shared",
 *   ...
 * }
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Parser for direct XSUAA service key format from BTP
 */
export declare class XsuaaServiceKeyParser {
    private log?;
    /**
     * Create a new XsuaaServiceKeyParser instance
     * @param log Optional logger for logging operations
     */
    constructor(log?: ILogger);
    /**
     * Check if this parser can handle the given raw service key data
     * @param rawData Raw JSON data from service key file
     * @returns true if data has direct XSUAA fields (url, clientid, clientsecret) without nested uaa object
     */
    canParse(rawData: unknown): boolean;
    /**
     * Parse raw service key data
     * @param rawData Raw JSON data from service key file
     * @returns Parsed service key object (normalized format)
     * @throws Error if data cannot be parsed or is invalid
     */
    parse(rawData: unknown): unknown;
}
