import type { ITokenRefresher } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { SapConfig } from '../config/sapConfig.js';
import type { ILogger } from '../logger.js';
import type { AbapConnection } from './AbapConnection.js';
export declare function createAbapConnection(config: SapConfig, logger?: ILogger | null, sessionId?: string, tokenRefresher?: ITokenRefresher, options?: {
    skipSessionType?: boolean;
}): AbapConnection;
//# sourceMappingURL=connectionFactory.d.ts.map