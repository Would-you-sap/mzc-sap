/**
 * OIDC Token Exchange Provider
 */
import type { ILogger, ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { BaseTokenProvider } from './BaseTokenProvider';
export interface OidcTokenExchangeProviderConfig {
    issuerUrl?: string;
    clientId: string;
    clientSecret?: string;
    subjectToken: string;
    subjectTokenType: string;
    scope?: string;
    audience?: string;
    actorToken?: string;
    actorTokenType?: string;
    tokenEndpoint?: string;
    accessToken?: string;
    refreshToken?: string;
    logger?: ILogger;
}
export declare class OidcTokenExchangeProvider extends BaseTokenProvider {
    private config;
    constructor(config: OidcTokenExchangeProviderConfig);
    protected getAuthType(): OAuth2GrantType;
    protected performLogin(): Promise<ITokenResult>;
    protected performRefresh(): Promise<ITokenResult>;
}
//# sourceMappingURL=OidcTokenExchangeProvider.d.ts.map