/**
 * Base Token Provider
 *
 * Abstract base class for all token providers.
 * Implements common token lifecycle management:
 * - Token caching
 * - Expiration checking
 * - Automatic refresh/relogin
 */
import type { ILogger, ITokenProvider, ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Abstract base class for token providers
 *
 * Provides common functionality for token lifecycle management:
 * - Caches tokens internally
 * - Checks expiration before returning tokens
 * - Automatically refreshes expired tokens
 * - Falls back to login if refresh fails
 */
export declare abstract class BaseTokenProvider implements ITokenProvider {
    protected authorizationToken?: string;
    protected refreshToken?: string;
    protected expiresAt?: number;
    protected tokenType?: 'jwt' | 'saml' | 'opaque';
    protected logger?: ILogger;
    /**
     * Format timestamp to readable date/time string
     * @param timestamp Timestamp in milliseconds
     * @returns Formatted date string (e.g., "2025-12-25 19:21:27 UTC")
     */
    protected formatExpirationDate(timestamp: number): string;
    /**
     * Format token for logging (start...end)
     */
    protected formatToken(token?: string): string | undefined;
    /**
     * Check if current token is valid (not expired)
     * @returns true if token exists and is not expired, false otherwise
     */
    protected isTokenValid(): boolean;
    /**
     * Abstract method to perform initial login/authorization
     * Must be implemented by concrete providers
     */
    protected abstract performLogin(): Promise<ITokenResult>;
    /**
     * Abstract method to refresh token
     * Must be implemented by concrete providers
     */
    protected abstract performRefresh(): Promise<ITokenResult>;
    /**
     * Abstract method to get authentication type
     * Must be implemented by concrete providers
     */
    protected abstract getAuthType(): OAuth2GrantType;
    /**
     * Main method - handles token lifecycle
     *
     * 1. If token is valid, return cached token
     * 2. If token expired and refresh token available, try refresh
     * 3. If refresh fails or no refresh token, perform login
     *
     * @returns Promise that resolves to token result
     */
    getTokens(): Promise<ITokenResult>;
    validateToken(_token: string, _serviceUrl?: string): Promise<boolean>;
    /**
     * Update internal token cache from result
     * @param result Token result to cache
     */
    protected updateTokens(result: ITokenResult): void;
    /**
     * Parse expiration time from JWT token
     * @param token JWT token string
     * @returns Expiration timestamp in milliseconds, or undefined if cannot parse
     */
    protected parseExpirationFromJWT(token: string): number | undefined;
    /**
     * Calculate expiresIn from JWT token
     * @param token JWT token string
     * @returns Expiration time in seconds, or undefined if cannot parse
     */
    protected calculateExpiresIn(token: string): number | undefined;
}
//# sourceMappingURL=BaseTokenProvider.d.ts.map