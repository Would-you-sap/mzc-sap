/**
 * OIDC discovery helper
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface OidcDiscoveryDocument {
    issuer: string;
    authorization_endpoint?: string;
    token_endpoint: string;
    device_authorization_endpoint?: string;
    jwks_uri?: string;
    end_session_endpoint?: string;
}
export declare function discoverOidc(issuerOrDiscoveryUrl: string, logger?: ILogger): Promise<OidcDiscoveryDocument>;
//# sourceMappingURL=oidcDiscovery.d.ts.map