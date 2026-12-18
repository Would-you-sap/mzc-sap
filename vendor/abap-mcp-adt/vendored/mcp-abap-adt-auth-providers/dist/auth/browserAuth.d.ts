/**
 * Browser authentication - OAuth2 flow for obtaining tokens
 */
import type { IAuthorizationConfig, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
type BrowserAuthConfig = IAuthorizationConfig & {
    authorizationUrl?: string;
};
/**
 * Exchange authorization code for tokens
 * @internal - Exported for testing
 */
export declare function exchangeCodeForToken(authConfig: IAuthorizationConfig, code: string, port?: number, log?: ILogger | null): Promise<{
    accessToken: string;
    refreshToken?: string;
}>;
/**
 * Start browser authentication flow
 * @param authConfig Authorization configuration with UAA credentials
 * @param browser Browser name (chrome, edge, firefox, system, none)
 * @param logger Optional logger instance. If not provided, uses default logger.
 * @param port Port for OAuth callback server (default: 3001)
 * @returns Promise that resolves to tokens
 * @internal - Internal function, not exported from package
 */
export declare function startBrowserAuth(authConfig: BrowserAuthConfig, browser?: string, logger?: ILogger, port?: number): Promise<{
    accessToken: string;
    refreshToken?: string;
}>;
export {};
//# sourceMappingURL=browserAuth.d.ts.map