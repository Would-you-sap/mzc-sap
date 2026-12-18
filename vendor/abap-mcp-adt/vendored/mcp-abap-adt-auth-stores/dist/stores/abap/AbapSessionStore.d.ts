/**
 * ABAP Session Store - extends base BTP store with sapUrl support
 *
 * Reads/writes session data from/to {destination}.env files in search paths.
 * Stores full ABAP configuration: SAP URL (sapUrl), JWT token, refresh token, UAA config, SAP client, language.
 * This extends base BTP store by adding sapUrl requirement.
 */
import type { IAuthorizationConfig, IConfig, IConnectionConfig, ILogger, ISessionStore } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * ABAP Session store implementation
 *
 * Searches for {destination}.env files in configured search paths.
 * Writes to first search path (highest priority).
 * Search paths priority:
 * 1. Constructor parameter (highest)
 * 2. AUTH_BROKER_PATH environment variable
 * 3. Current working directory (lowest)
 */
export declare class AbapSessionStore implements ISessionStore {
    protected directory: string;
    private log?;
    private defaultServiceUrl?;
    /**
     * Create a new AbapSessionStore instance
     * @param directory Directory where session .env files are located
     * @param log Optional logger for logging operations
     * @param defaultServiceUrl Optional default service URL to use when serviceUrl is not provided in config
     */
    constructor(directory: string, log?: ILogger, defaultServiceUrl?: string);
    /**
     * Load session from file
     * @param filePath Path to session file
     * @returns Parsed EnvConfig or null if invalid
     */
    private loadFromFile;
    /**
     * Convert IConfig to internal format for ENV file storage
     * @param config IConfig to convert
     * @returns Internal format (AbapSessionData)
     */
    private convertToInternalFormat;
    /**
     * Save session to ENV file
     * @param filePath Path to session file
     * @param config Internal format (AbapSessionData) for ENV file
     */
    private saveToFile;
    /**
     * Save session configuration for destination
     * @param destination Destination name (e.g., "TRIAL" or "mcp")
     * @param config Session configuration to save
     */
    saveSession(destination: string, config: IConfig): Promise<void>;
    /**
     * Delete session for destination
     * @param destination Destination name (e.g., "TRIAL" or "mcp")
     */
    deleteSession(destination: string): Promise<void>;
    /**
     * Load session configuration for destination
     * Returns optional composition of IAuthorizationConfig and IConnectionConfig
     * @param destination Destination name
     * @returns IConfig with actual values or null if not found
     */
    loadSession(destination: string): Promise<IConfig | null>;
    /**
     * Load raw session data (internal representation)
     * Used internally for setAuthorizationConfig and setConnectionConfig
     */
    private loadRawSession;
    /**
     * Get authorization configuration with actual values (not file paths)
     * Returns values needed for obtaining and refreshing tokens
     * @param destination Destination name
     * @returns AuthorizationConfig with actual values or null if not found
     */
    getAuthorizationConfig(destination: string): Promise<IAuthorizationConfig | null>;
    /**
     * Get connection configuration with actual values (not file paths)
     * Returns values needed for connecting to services
     * @param destination Destination name
     * @returns ConnectionConfig with actual values or null if not found
     */
    getConnectionConfig(destination: string): Promise<IConnectionConfig | null>;
    /**
     * Set authorization configuration
     * Updates values needed for obtaining and refreshing tokens
     * Creates new session if it doesn't exist
     * @param destination Destination name
     * @param config IAuthorizationConfig with values to set
     */
    setAuthorizationConfig(destination: string, config: IAuthorizationConfig): Promise<void>;
    /**
     * Set connection configuration
     * Updates values needed for connecting to services
     * Creates new session if it doesn't exist
     * @param destination Destination name
     * @param config IConnectionConfig with values to set
     */
    setConnectionConfig(destination: string, config: IConnectionConfig): Promise<void>;
}
