/**
 * SAML2 Pure Provider
 *
 * Returns SAMLResponse as authorizationToken (non-JWT).
 */
import type { ILogger, ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { BaseTokenProvider } from './BaseTokenProvider';
import type { Saml2AssertionConfig } from './saml2Utils';
export interface Saml2PureProviderConfig extends Saml2AssertionConfig {
    logger?: ILogger;
    cookieProvider: (samlResponse: string) => Promise<string>;
}
export declare class Saml2PureProvider extends BaseTokenProvider {
    private config;
    constructor(config: Saml2PureProviderConfig);
    protected getAuthType(): OAuth2GrantType;
    protected performLogin(): Promise<ITokenResult>;
    protected performRefresh(): Promise<ITokenResult>;
}
//# sourceMappingURL=Saml2PureProvider.d.ts.map