/**
 * Env File Session Store - reads session from a specific .env file
 *
 * This store reads connection configuration from a .env file at a specified path.
 * Unlike other stores that work with directories, this one works with a single file.
 *
 * Use case: `mcp-abap-adt --env=/path/to/.env`
 *
 * The store reads initial config from .env file and can update JWT tokens back to the file.
 * For token refresh scenarios (JWT), the refreshed token is written back to the .env file.
 */
import type { IAuthorizationConfig, IConfig, IConnectionConfig, ILogger, ISessionStore } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Session store that reads from a specific .env file
 */
export declare class EnvFileSessionStore implements ISessionStore {
    private envFilePath;
    private log?;
    private loadedData;
    private inMemoryUpdates;
    /**
     * Create a new EnvFileSessionStore
     * @param envFilePath Absolute path to the .env file
     * @param log Optional logger
     */
    constructor(envFilePath: string, log?: ILogger);
    /**
     * Get the auth type from the loaded .env file
     */
    getAuthType(): 'basic' | 'jwt' | null;
    /**
     * Parse .env file content into key-value pairs
     */
    private parseEnvContent;
    /**
     * Load and parse the .env file
     */
    private loadEnvFile;
    /**
     * Convert internal format to IConfig
     */
    private toIConfig;
    loadSession(destination: string): Promise<IConfig | null>;
    saveSession(destination: string, config: IConfig): Promise<void>;
    getConnectionConfig(destination: string): Promise<IConnectionConfig | null>;
    setConnectionConfig(destination: string, config: IConnectionConfig): Promise<void>;
    getAuthorizationConfig(destination: string): Promise<IAuthorizationConfig | null>;
    setAuthorizationConfig(destination: string, config: IAuthorizationConfig): Promise<void>;
    getToken(destination: string): Promise<string | undefined>;
    setToken(destination: string, token: string): Promise<void>;
    getRefreshToken(destination: string): Promise<string | undefined>;
    setRefreshToken(destination: string, refreshToken: string): Promise<void>;
    /**
     * Save in-memory updates back to the .env file
     * Updates only JWT-related variables (SAP_JWT_TOKEN, SAP_REFRESH_TOKEN)
     */
    save(): Promise<void>;
    /**
     * Clear in-memory updates (useful for testing)
     */
    clear(): void;
}
