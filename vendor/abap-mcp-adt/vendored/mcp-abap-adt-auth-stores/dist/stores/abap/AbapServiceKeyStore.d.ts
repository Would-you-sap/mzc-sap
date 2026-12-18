/**
 * ABAP Service key store - reads ABAP service keys from {destination}.json files
 */
import type { IAuthorizationConfig, IConfig, IConnectionConfig, ILogger, IServiceKeyStore } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * ABAP Service key store implementation
 *
 * Uses JsonFileHandler for file operations and AbapServiceKeyParser for parsing.
 */
export declare class AbapServiceKeyStore implements IServiceKeyStore {
    private directory;
    private parser;
    private log?;
    /**
     * Create a new AbapServiceKeyStore instance
     * @param directory Directory where service key .json files are located
     * @param log Optional logger for logging operations
     */
    constructor(directory: string, log?: ILogger);
    /**
     * Get service key for destination
     * @param destination Destination name (e.g., "TRIAL")
     * @returns IConfig with actual values or null if not found
     */
    getServiceKey(destination: string): Promise<IConfig | null>;
    /**
     * Get authorization configuration from service key
     * @param destination Destination name (e.g., "TRIAL")
     * @returns IAuthorizationConfig with actual values or null if not found
     */
    getAuthorizationConfig(destination: string): Promise<IAuthorizationConfig | null>;
    /**
     * Get connection configuration from service key
     * @param destination Destination name (e.g., "TRIAL")
     * @returns IConnectionConfig with actual values or null if not found
     */
    getConnectionConfig(destination: string): Promise<IConnectionConfig | null>;
}
