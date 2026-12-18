/**
 * XSUAA Environment file loader - loads .env files with XSUAA_* variables for XSUAA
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
 * Load XSUAA environment configuration from {destination}.env file
 * Reads XSUAA_* variables instead of SAP_* variables
 * @param destination Destination name
 * @param directory Directory where the file is located
 * @param log Optional logger for logging operations
 * @returns XsuaaSessionConfig object or null if file not found
 */
export declare function loadXsuaaEnvFile(destination: string, directory: string, log?: ILogger): Promise<XsuaaSessionConfig | null>;
export {};
