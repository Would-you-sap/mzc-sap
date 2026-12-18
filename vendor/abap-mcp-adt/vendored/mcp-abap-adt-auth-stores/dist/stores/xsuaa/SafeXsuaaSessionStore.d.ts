/**
 * Safe XSUAA Session Store - in-memory session storage for XSUAA connections (same as base BTP, without sapUrl)
 *
 * Stores XSUAA configuration in memory only.
 * Does not persist to disk - suitable for secure environments.
 */
import type { IAuthorizationConfig, IConfig, IConnectionConfig, ILogger, ISessionStore } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Safe XSUAA Session store implementation
 *
 * Stores session data in memory only (no file I/O).
 * Suitable for secure environments where tokens should not be persisted to disk.
 */
export declare class SafeXsuaaSessionStore implements ISessionStore {
    private sessions;
    private log?;
    private defaultServiceUrl;
    /**
     * Create a new SafeXsuaaSessionStore instance
     * @param defaultServiceUrl Default service URL (required for XSUAA - cannot be obtained from service key)
     * @param log Optional logger for logging operations
     */
    constructor(defaultServiceUrl: string, log?: ILogger);
    private loadRawSession;
    private validateSessionConfig;
    private convertToInternalFormat;
    loadSession(destination: string): Promise<IConfig | null>;
    saveSession(destination: string, config: IConfig): Promise<void>;
    deleteSession(destination: string): Promise<void>;
    getConnectionConfig(destination: string): Promise<IConnectionConfig | null>;
    setConnectionConfig(destination: string, config: IConnectionConfig): Promise<void>;
    getAuthorizationConfig(destination: string): Promise<IAuthorizationConfig | null>;
    setAuthorizationConfig(destination: string, config: IAuthorizationConfig): Promise<void>;
}
