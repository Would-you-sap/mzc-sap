/**
 * Environment file loader - loads .env files by destination name for ABAP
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
 * Load environment configuration from {destination}.env file
 * @param destination Destination name
 * @param directory Directory where the file is located
 * @param log Optional logger for logging operations
 * @returns EnvConfig object or null if file not found
 */
export declare function loadEnvFile(destination: string, directory: string, log?: ILogger): Promise<EnvConfig | null>;
export {};
