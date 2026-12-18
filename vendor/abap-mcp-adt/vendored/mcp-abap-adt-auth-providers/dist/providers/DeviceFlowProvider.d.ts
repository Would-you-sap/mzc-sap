/**
 * Device Flow Token Provider
 *
 * Uses OAuth2 Device Flow for devices without browser or input capabilities.
 * User authorizes on another device by entering a code.
 */
import type { ITokenResult, OAuth2GrantType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { BaseTokenProvider } from './BaseTokenProvider';
export interface DeviceFlowProviderConfig {
    uaaUrl: string;
    clientId: string;
    clientSecret?: string;
    scope?: string;
    accessToken?: string;
    refreshToken?: string;
}
/**
 * Device Flow token provider
 *
 * Uses OAuth2 Device Flow - user authorizes on another device.
 * Supports refresh token if provided by server.
 */
export declare class DeviceFlowProvider extends BaseTokenProvider {
    private config;
    constructor(config: DeviceFlowProviderConfig);
    protected getAuthType(): OAuth2GrantType;
    protected performLogin(): Promise<ITokenResult>;
    protected performRefresh(): Promise<ITokenResult>;
}
//# sourceMappingURL=DeviceFlowProvider.d.ts.map