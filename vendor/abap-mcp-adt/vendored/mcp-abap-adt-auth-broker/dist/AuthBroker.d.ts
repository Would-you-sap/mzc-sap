/**
 * Main AuthBroker class for managing JWT tokens based on destinations
 */
import { type ILogger, type ITokenRefresher } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ITokenProvider } from './providers';
import type { IAuthorizationConfig, IConnectionConfig, IServiceKeyStore, ISessionStore } from './stores/interfaces';
/**
 * Configuration object for AuthBroker constructor
 */
export interface AuthBrokerConfig {
    /** Session store (required) - stores and retrieves session data */
    sessionStore: ISessionStore;
    /** Service key store (optional) - stores and retrieves service keys */
    serviceKeyStore?: IServiceKeyStore;
    /** Token provider (required) - handles token refresh and authentication flows through browser-based authorization (e.g., XSUAA provider) */
    tokenProvider: ITokenProvider;
    /**
     * Allow browser-based authentication (optional, default: true)
     * When false, getToken() will throw BROWSER_AUTH_REQUIRED error instead of blocking on browser auth.
     * Use this for headless/non-interactive environments (e.g., MCP stdio transport).
     */
    allowBrowserAuth?: boolean;
}
/**
 * AuthBroker manages JWT authentication tokens for destinations
 */
export declare class AuthBroker {
    private browser;
    private logger;
    private serviceKeyStore;
    private sessionStore;
    private tokenProvider;
    private allowBrowserAuth;
    /**
     * Create a new AuthBroker instance
     * @param config Configuration object with stores and token provider
     *               - sessionStore: Store for session data (required)
     *               - serviceKeyStore: Store for service keys (optional)
     *               - tokenProvider: Token provider implementing ITokenProvider interface (required) - handles browser-based authorization
     * @param browser Optional browser name for authentication (chrome, edge, firefox, system, headless, none).
     *                Default: 'system' (system default browser).
     *                Use 'headless' for SSH/remote sessions - logs URL and waits for manual callback.
     *                Use 'none' for automated tests - logs URL and rejects immediately.
     * @param logger Optional logger instance implementing ILogger interface. If not provided, uses no-op logger.
     */
    constructor(config: AuthBrokerConfig, browser?: string, logger?: ILogger);
    /**
     * Load session data (connection and authorization configs)
     */
    private loadSessionData;
    /**
     * Get serviceUrl from session or service key store
     */
    private getServiceUrl;
    /**
     * Get UAA credentials from session or service key
     */
    private getAuthorizationConfigFromServiceKey;
    /**
     * Save token and config to session
     */
    private saveTokenToSession;
    private requestTokens;
    private persistTokenResult;
    /**
     * Get authentication token for destination.
     * Uses tokenProvider for all authentication operations (browser-based authorization).
     *
     * **Flow:**
     * **Step 0: Initialize Session with Token (if needed)**
     * - Check if session has `authorizationToken` AND UAA credentials
     * - If both are empty AND serviceKeyStore is available:
     *   - Get UAA credentials from service key
     *   - Use tokenProvider for browser-based authentication
     *   - Save token and refresh token to session
     *
     * **Step 1: Token Validation**
     * - If token exists in session, validate it (if provider supports validation)
     * - If valid → return token
     * - If invalid or no token → continue to refresh
     *
     * **Step 2: Refresh Token Flow**
     * - Check if refresh token exists in session
     * - If refresh token exists:
     *   - Use tokenProvider to refresh token (browser-based or refresh grant)
     *   - Save new token to session
     *   - Return new token
     * - Otherwise → proceed to Step 3
     *
     * **Step 3: New Token Flow**
     * - Get UAA credentials from session or service key
     * - Use tokenProvider for browser-based authentication
     * - Save new token to session
     * - Return new token
     *
     * **Important Notes:**
     * - All authentication is handled by tokenProvider (e.g., XSUAA provider)
     * - Provider uses browser-based authorization to ensure proper role assignment
     * - Direct UAA HTTP requests are not used to avoid role assignment issues
     *
     * @param destination Destination name (e.g., "TRIAL")
     * @returns Promise that resolves to JWT token string
     * @throws Error if session initialization fails or authentication failed
     */
    getToken(destination: string): Promise<string>;
    /**
     * Force refresh token for destination.
     * Uses refresh token from session if available, otherwise uses UAA credentials from session or service key.
     * @param destination Destination name (e.g., "TRIAL")
     * @returns Promise that resolves to new JWT token string
     */
    refreshToken(destination: string): Promise<string>;
    /**
     * Get authorization configuration for destination
     * @param destination Destination name (e.g., "TRIAL")
     * @returns Promise that resolves to IAuthorizationConfig or null if not found
     */
    getAuthorizationConfig(destination: string): Promise<IAuthorizationConfig | null>;
    /**
     * Get connection configuration for destination
     * @param destination Destination name (e.g., "TRIAL")
     * @returns Promise that resolves to IConnectionConfig or null if not found
     */
    getConnectionConfig(destination: string): Promise<IConnectionConfig | null>;
    /**
     * Create a token refresher for a specific destination.
     *
     * The token refresher is designed to be injected into JwtAbapConnection via DI,
     * allowing the connection to handle token refresh transparently without knowing
     * about authentication internals.
     *
     * **Usage:**
     * ```typescript
     * const broker = new AuthBroker(config);
     * const tokenRefresher = broker.createTokenRefresher('TRIAL');
     * const connection = new JwtAbapConnection(config, tokenRefresher);
     * ```
     *
     * @param destination Destination name (e.g., "TRIAL")
     * @returns ITokenRefresher implementation for the given destination
     */
    createTokenRefresher(destination: string): ITokenRefresher;
}
//# sourceMappingURL=AuthBroker.d.ts.map