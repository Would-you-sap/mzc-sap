/**
 * XSUAA Token storage - saves tokens to .env files with XSUAA_* variables
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
interface XsuaaSessionConfig {
    mcpUrl?: string;
    jwtToken: string;
    refreshToken?: string;
    uaaUrl?: string;
    uaaClientId?: string;
    uaaClientSecret?: string;
}
/**
 * Save XSUAA token to {destination}.env file using XSUAA_* variables
 * @param destination Destination name
 * @param savePath Path where to save the file
 * @param config XSUAA session configuration to save
 * @param log Optional logger for logging operations
 */
export declare function saveXsuaaTokenToEnv(destination: string, savePath: string, config: XsuaaSessionConfig, log?: ILogger): Promise<void>;
export {};
