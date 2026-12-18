/**
 * Safe ABAP Session Store - in-memory session storage for ABAP connections (with sapUrl)
 *
 * Stores full ABAP configuration (with sapUrl) in memory only.
 * Does not persist to disk - suitable for secure environments.
 */
import type { IAuthorizationConfig, IConfig, IConnectionConfig, ILogger, ISessionStore } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Safe ABAP Session store implementation
 *
 * Stores session data in memory only (no file I/O).
 * Suitable for secure environments where tokens should not be persisted to disk.
 */
export declare class SafeAbapSessionStore implements ISessionStore {
    private sessions;
    private log?;
    private defaultServiceUrl?;
    /**
     * Create a new SafeAbapSessionStore instance
     * @param log Optional logger for logging operations
     * @param defaultServiceUrl Optional default service URL to use when serviceUrl is not provided in config
     */
    constructor(log?: ILogger, defaultServiceUrl?: string);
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
