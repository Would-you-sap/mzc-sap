/**
 * Enhancement update operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import { type EnhancementType, type IUpdateEnhancementParams } from './types';
/**
 * Low-level: Update enhancement source code (PUT)
 * Only available for enhoxhh (Source Code Plugin) type
 *
 * NOTE: Object must be locked before calling this function
 *
 * @param connection - SAP connection
 * @param args - Update parameters
 * @returns Axios response
 */
export declare function update(connection: IAbapConnection, args: IUpdateEnhancementParams, logger?: ILogger): Promise<AxiosResponse>;
/**
 * Convenience function: Update enhancement with simpler signature
 *
 * @param connection - SAP connection
 * @param enhancementType - Enhancement type
 * @param enhancementName - Enhancement name
 * @param sourceCode - New source code
 * @param lockHandle - Lock handle
 * @param transportRequest - Optional transport request
 * @returns Axios response
 */
export declare function updateEnhancement(connection: IAbapConnection, enhancementType: EnhancementType, enhancementName: string, sourceCode: string, lockHandle: string, transportRequest?: string, logger?: ILogger): Promise<AxiosResponse>;
//# sourceMappingURL=update.d.ts.map