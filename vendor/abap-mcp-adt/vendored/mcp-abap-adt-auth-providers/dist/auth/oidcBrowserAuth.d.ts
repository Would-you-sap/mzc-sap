/**
 * OIDC browser authorization code flow (capture code)
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
export declare function startOidcBrowserAuth(authorizationUrl: string, browser: string, logger?: ILogger, port?: number): Promise<{
    code: string;
    state?: string;
}>;
//# sourceMappingURL=oidcBrowserAuth.d.ts.map