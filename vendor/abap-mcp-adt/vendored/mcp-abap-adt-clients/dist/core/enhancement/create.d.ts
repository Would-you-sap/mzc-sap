/**
 * Enhancement create operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import { type ICreateEnhancementParams } from './types';
/**
 * Low-level: Create enhancement object with metadata (POST)
 * Does NOT lock/upload/activate - just creates the object
 *
 * NOTE: Requires stateful session mode enabled via connection.setSessionType("stateful")
 *
 * @param connection - SAP connection
 * @param args - Create parameters
 * @returns Axios response
 */
export declare function create(connection: IAbapConnection, args: ICreateEnhancementParams, logger?: ILogger): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map