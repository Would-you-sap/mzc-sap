/**
 * Authorization Code Token Provider
 *
 * Uses authorization_code grant type with browser-based OAuth2 flow.
 * Supports pre-built authorization URLs and automatic refresh.
 */
import type { ILogger, ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { BaseTokenProvider } from './BaseTokenProvider';
export interface AuthorizationCodeProviderConfig {
    uaaUrl: string;
    clientId: string;
    clientSecret: string;
    authorizationUrl?: string;
    browser?: string;
    redirectPort?: number;
    accessToken?: string;
    refreshToken?: string;
    logger?: ILogger;
}
/**
 * Authorization Code token provider
 *
 * Uses authorization_code grant type with browser-based OAuth2 flow.
 * Supports pre-built authorization URLs and automatic token refresh.
 */
export declare class AuthorizationCodeProvider extends BaseTokenProvider {
    private config;
    constructor(config: AuthorizationCodeProviderConfig);
    getTokens(): Promise<ITokenResult>;
    protected getAuthType(): OAuth2GrantType;
    protected performLogin(): Promise<ITokenResult>;
    protected performRefresh(): Promise<ITokenResult>;
}
//# sourceMappingURL=AuthorizationCodeProvider.d.ts.map