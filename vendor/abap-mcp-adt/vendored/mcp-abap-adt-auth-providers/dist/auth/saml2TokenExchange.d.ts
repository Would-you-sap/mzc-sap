/**
 * SAML 2.0 bearer assertion exchange
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface Saml2TokenExchangeResponse {
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
    tokenType?: string;
}
export declare function exchangeSamlAssertion(samlResponse: string, tokenUrl: string, clientId: string | undefined, clientSecret: string | undefined, logger?: ILogger): Promise<Saml2TokenExchangeResponse>;
//# sourceMappingURL=saml2TokenExchange.d.ts.map