/**
 * SAML2 Bearer Provider
 *
 * Exchanges SAMLResponse for OAuth2 access token.
 */
import type { ILogger, ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { BaseTokenProvider } from './BaseTokenProvider';
import type { Saml2AssertionConfig, Saml2BearerExchangeConfig } from './saml2Utils';
export interface Saml2BearerProviderConfig extends Saml2AssertionConfig, Saml2BearerExchangeConfig {
    logger?: ILogger;
    accessToken?: string;
    refreshToken?: string;
}
export declare class Saml2BearerProvider extends BaseTokenProvider {
    private config;
    constructor(config: Saml2BearerProviderConfig);
    protected getAuthType(): OAuth2GrantType;
    protected performLogin(): Promise<ITokenResult>;
    protected performRefresh(): Promise<ITokenResult>;
}
//# sourceMappingURL=Saml2BearerProvider.d.ts.map