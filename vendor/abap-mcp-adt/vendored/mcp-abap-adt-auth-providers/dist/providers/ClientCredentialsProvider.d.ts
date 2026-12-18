/**
 * Client Credentials Token Provider
 *
 * Uses client_credentials grant type for service-to-service authentication.
 * No browser required, no refresh token provided.
 */
import type { ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { BaseTokenProvider } from './BaseTokenProvider';
export interface ClientCredentialsProviderConfig {
    uaaUrl: string;
    clientId: string;
    clientSecret: string;
}
/**
 * Client Credentials token provider
 *
 * Uses client_credentials grant type - no browser, no refresh token.
 * Tokens are cached and automatically refreshed when expired.
 */
export declare class ClientCredentialsProvider extends BaseTokenProvider {
    private config;
    constructor(config: ClientCredentialsProviderConfig);
    getTokens(): Promise<ITokenResult>;
    protected getAuthType(): OAuth2GrantType;
    protected performLogin(): Promise<ITokenResult>;
    protected performRefresh(): Promise<ITokenResult>;
}
//# sourceMappingURL=ClientCredentialsProvider.d.ts.map