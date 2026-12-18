/**
 * OIDC Password Grant Provider
 */
import type { ILogger, ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { BaseTokenProvider } from './BaseTokenProvider';
export interface OidcPasswordProviderConfig {
    issuerUrl?: string;
    clientId: string;
    clientSecret?: string;
    username: string;
    password: string;
    scopes?: string[];
    tokenEndpoint?: string;
    accessToken?: string;
    refreshToken?: string;
    logger?: ILogger;
}
export declare class OidcPasswordProvider extends BaseTokenProvider {
    private config;
    constructor(config: OidcPasswordProviderConfig);
    protected getAuthType(): OAuth2GrantType;
    protected performLogin(): Promise<ITokenResult>;
    protected performRefresh(): Promise<ITokenResult>;
}
//# sourceMappingURL=OidcPasswordProvider.d.ts.map