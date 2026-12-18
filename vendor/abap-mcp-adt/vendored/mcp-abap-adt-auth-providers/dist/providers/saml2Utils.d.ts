/**
 * SAML2 provider shared helpers
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
export type Saml2AssertionFlow = 'browser' | 'manual' | 'assertion';
export interface Saml2CommonConfig {
    idpSsoUrl: string;
    spEntityId: string;
    acsUrl?: string;
    relayState?: string;
    authorizationUrl?: string;
    browser?: string;
    redirectPort?: number;
    logger?: ILogger;
}
export interface Saml2AssertionConfig extends Saml2CommonConfig {
    assertionFlow: Saml2AssertionFlow;
    assertionProvider?: () => Promise<string>;
    manualInput?: () => Promise<string>;
}
export interface Saml2BearerExchangeConfig {
    tokenUrl?: string;
    uaaUrl?: string;
    clientId?: string;
    clientSecret?: string;
}
export declare function resolveAcsUrl(config: Saml2CommonConfig): string;
export declare function resolveTokenUrl(config: Saml2BearerExchangeConfig): string;
export declare function getSamlAssertion(config: Saml2AssertionConfig): Promise<string>;
//# sourceMappingURL=saml2Utils.d.ts.map