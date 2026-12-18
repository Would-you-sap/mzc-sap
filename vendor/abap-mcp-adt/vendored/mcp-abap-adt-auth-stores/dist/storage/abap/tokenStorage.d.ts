/**
 * Token storage - saves tokens to .env files for ABAP
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
interface EnvConfig {
    sapUrl: string;
    sapClient?: string;
    jwtToken?: string;
    sessionCookies?: string;
    username?: string;
    password?: string;
    authType?: 'basic' | 'jwt' | 'saml';
    refreshToken?: string;
    uaaUrl?: string;
    uaaClientId?: string;
    uaaClientSecret?: string;
    language?: string;
}
/**
 * Save token to {destination}.env file
 * @param destination Destination name
 * @param savePath Path where to save the file
 * @param config Configuration to save
 * @param log Optional logger for logging operations
 */
export declare function saveTokenToEnv(destination: string, savePath: string, config: Partial<EnvConfig> & {
    sapUrl: string;
    jwtToken?: string;
}, log?: ILogger): Promise<void>;
export {};
