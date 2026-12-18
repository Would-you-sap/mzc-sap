/**
 * OIDC Authorization Code Provider (with PKCE)
 */
import type { ILogger, ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { BaseTokenProvider } from './BaseTokenProvider';
export interface OidcBrowserProviderConfig {
    issuerUrl?: string;
    clientId: string;
    clientSecret?: string;
    scopes?: string[];
    browser?: string;
    redirectPort?: number;
    redirectUri?: string;
    authorizationCode?: string;
    authorizationCodeProvider?: () => Promise<string>;
    authorizationEndpoint?: string;
    tokenEndpoint?: string;
    accessToken?: string;
    refreshToken?: string;
    logger?: ILogger;
}
export declare class OidcBrowserProvider extends BaseTokenProvider {
    private config;
    constructor(config: OidcBrowserProviderConfig);
    protected getAuthType(): OAuth2GrantType;
    protected performLogin(): Promise<ITokenResult>;
    protected performRefresh(): Promise<ITokenResult>;
    private resolveAuthorizationCode;
}
//# sourceMappingURL=OidcBrowserProvider.d.ts.map