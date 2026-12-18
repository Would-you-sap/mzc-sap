/**
 * OIDC token endpoint helpers
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface OidcTokenResponse {
    accessToken: string;
    refreshToken?: string;
    idToken?: string;
    expiresIn?: number;
    tokenType?: string;
}
export declare function exchangeAuthorizationCode(tokenEndpoint: string, clientId: string, clientSecret: string | undefined, code: string, redirectUri: string, codeVerifier: string, logger?: ILogger): Promise<OidcTokenResponse>;
export declare function refreshOidcToken(tokenEndpoint: string, clientId: string, clientSecret: string | undefined, refreshToken: string, logger?: ILogger): Promise<OidcTokenResponse>;
export interface OidcDeviceFlowInitResponse {
    deviceCode: string;
    userCode: string;
    verificationUri: string;
    verificationUriComplete?: string;
    interval?: number;
    expiresIn?: number;
}
export declare function initiateDeviceAuthorization(deviceEndpoint: string, clientId: string, scope: string | undefined, logger?: ILogger): Promise<OidcDeviceFlowInitResponse>;
export declare function pollDeviceTokens(tokenEndpoint: string, clientId: string, clientSecret: string | undefined, deviceCode: string, interval?: number, logger?: ILogger): Promise<OidcTokenResponse>;
export declare function passwordGrant(tokenEndpoint: string, clientId: string, clientSecret: string | undefined, username: string, password: string, scope: string | undefined, logger?: ILogger): Promise<OidcTokenResponse>;
export declare function tokenExchange(tokenEndpoint: string, clientId: string, clientSecret: string | undefined, subjectToken: string, subjectTokenType: string, scope: string | undefined, audience: string | undefined, actorToken?: string, actorTokenType?: string, logger?: ILogger): Promise<OidcTokenResponse>;
//# sourceMappingURL=oidcToken.d.ts.map