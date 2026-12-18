/**
 * SAML 2.0 auth helpers
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface Saml2AuthConfig {
    idpSsoUrl: string;
    spEntityId: string;
    acsUrl: string;
    relayState?: string;
    authorizationUrl?: string;
}
export declare function buildSamlAuthorizationUrl(config: Saml2AuthConfig): string;
export declare function startSamlBrowserAuth(config: Saml2AuthConfig, browser: string, logger?: ILogger, port?: number): Promise<string>;
export declare function parseSamlNotOnOrAfter(samlResponse: string): number | undefined;
//# sourceMappingURL=saml2Auth.d.ts.map