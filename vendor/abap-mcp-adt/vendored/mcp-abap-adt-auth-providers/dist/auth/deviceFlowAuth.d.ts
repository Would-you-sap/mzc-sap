/**
 * Device Flow authentication
 *
 * OAuth2 Device Flow for devices without browser or input capabilities.
 * User authorizes on another device by entering a code.
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface DeviceFlowResult {
    deviceCode: string;
    userCode: string;
    verificationUri: string;
    verificationUriComplete?: string;
    expiresIn: number;
    interval?: number;
}
export interface DeviceFlowTokens {
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
}
/**
 * Initiate device flow - get device code and user code
 * @param uaaUrl UAA URL
 * @param clientId Client ID
 * @param scope Optional scope (space-separated)
 * @param logger Optional logger
 * @returns Promise that resolves to device flow result
 * @internal - Internal function, not exported from package
 */
export declare function initiateDeviceFlow(uaaUrl: string, clientId: string, scope?: string, logger?: ILogger): Promise<DeviceFlowResult>;
/**
 * Poll for tokens using device code
 * @param uaaUrl UAA URL
 * @param clientId Client ID
 * @param clientSecret Client secret (optional for public clients)
 * @param deviceCode Device code from initiateDeviceFlow
 * @param interval Polling interval in seconds
 * @param logger Optional logger
 * @returns Promise that resolves to tokens
 * @internal - Internal function, not exported from package
 */
export declare function pollForDeviceTokens(uaaUrl: string, clientId: string, clientSecret: string | undefined, deviceCode: string, interval?: number, logger?: ILogger): Promise<DeviceFlowTokens>;
//# sourceMappingURL=deviceFlowAuth.d.ts.map