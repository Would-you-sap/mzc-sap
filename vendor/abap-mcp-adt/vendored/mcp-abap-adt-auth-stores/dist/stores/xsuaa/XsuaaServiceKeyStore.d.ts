/**
 * XSUAA Service key store - reads XSUAA service keys from {destination}.json files
 */
import type { IAuthorizationConfig, IConfig, IConnectionConfig, ILogger, IServiceKeyStore } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * XSUAA Service key store implementation
 *
 * Reads XSUAA service keys from JSON files. Supports:
 * - Flat format: { clientid, clientsecret, url }
 * - With credentials wrapper: { credentials: { clientid, clientsecret, url } }
 * - Nested uaa format: { uaa: { clientid, clientsecret, url } }
 */
export declare class XsuaaServiceKeyStore implements IServiceKeyStore {
    private directory;
    private log?;
    /**
     * Create a new XsuaaServiceKeyStore instance
     * @param directory Directory where service key .json files are located
     * @param log Optional logger for logging operations
     */
    constructor(directory: string, log?: ILogger);
    /**
     * Get service key for destination
     * @param destination Destination name (e.g., "mcp")
     * @returns IConfig with actual values or null if not found
     */
    getServiceKey(destination: string): Promise<IConfig | null>;
    /**
     * Get authorization configuration from service key
     * @param destination Destination name (e.g., "mcp")
     * @returns IAuthorizationConfig with actual values or null if not found
     */
    getAuthorizationConfig(destination: string): Promise<IAuthorizationConfig | null>;
    /**
     * Get connection configuration from service key
     * @param destination Destination name (e.g., "mcp")
     * @returns IConnectionConfig with actual values or null if not found
     */
    getConnectionConfig(destination: string): Promise<IConnectionConfig | null>;
}
