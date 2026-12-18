/**
 * XSUAA Session Store - stores XSUAA session data (same as base BTP, without sapUrl)
 *
 * This is an alias for BtpSessionStore for backward compatibility.
 * Stores to {destination}.env files with XSUAA_* variables.
 */
import type { IAuthorizationConfig, IConfig, IConnectionConfig, ILogger, ISessionStore } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * XSUAA Session Store implementation
 *
 * Stores session data in {destination}.env files using XSUAA_* variables.
 * Search paths priority:
 * 1. Constructor parameter (highest)
 * 2. AUTH_BROKER_PATH environment variable
 * 3. Current working directory (lowest)
 */
export declare class XsuaaSessionStore implements ISessionStore {
    protected directory: string;
    private log?;
    private defaultServiceUrl;
    /**
     * Create a new XsuaaSessionStore instance
     * @param directory Directory where session .env files are located
     * @param defaultServiceUrl Default service URL (required for XSUAA - cannot be obtained from service key)
     * @param log Optional logger for logging operations
     */
    constructor(directory: string, defaultServiceUrl: string, log?: ILogger);
    /**
     * Get file name for destination
     * @param destination Destination name
     * @returns File name (e.g., "mcp.env")
     */
    protected getFileName(destination: string): string;
    /**
     * Load session from file
     * @param filePath Path to session file
     * @returns Parsed XsuaaSessionData or null if invalid
     */
    protected loadFromFile(filePath: string): Promise<unknown | null>;
    /**
     * Convert IConfig to internal format for ENV file storage
     * @param config IConfig to convert
     * @returns Internal format (XsuaaSessionData)
     */
    protected convertToInternalFormat(config: IConfig): Record<string, unknown>;
    /**
     * Save session to ENV file
     * @param filePath Path to session file
     * @param config Internal format (XsuaaSessionData) for ENV file
     */
    protected saveToFile(filePath: string, config: Record<string, unknown>): Promise<void>;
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
     * Used internally for getAuthorizationConfig, getConnectionConfig, setAuthorizationConfig and setConnectionConfig
     */
    private loadRawSession;
    getConnectionConfig(destination: string): Promise<IConnectionConfig | null>;
    setConnectionConfig(destination: string, config: IConnectionConfig): Promise<void>;
    getAuthorizationConfig(destination: string): Promise<IAuthorizationConfig | null>;
    setAuthorizationConfig(destination: string, config: IAuthorizationConfig): Promise<void>;
}
