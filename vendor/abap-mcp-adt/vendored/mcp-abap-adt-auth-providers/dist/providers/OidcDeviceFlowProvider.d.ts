/**
 * OIDC Device Flow Provider
 */
import type { ILogger, ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { BaseTokenProvider } from './BaseTokenProvider';
export interface OidcDeviceFlowProviderConfig {
    issuerUrl?: string;
    clientId: string;
    clientSecret?: string;
    scopes?: string[];
    deviceAuthorizationEndpoint?: string;
    tokenEndpoint?: string;
    accessToken?: string;
    refreshToken?: string;
    logger?: ILogger;
}
export declare class OidcDeviceFlowProvider extends BaseTokenProvider {
    private config;
    constructor(config: OidcDeviceFlowProviderConfig);
    protected getAuthType(): OAuth2GrantType;
    protected performLogin(): Promise<ITokenResult>;
    protected performRefresh(): Promise<ITokenResult>;
}
//# sourceMappingURL=OidcDeviceFlowProvider.d.ts.map