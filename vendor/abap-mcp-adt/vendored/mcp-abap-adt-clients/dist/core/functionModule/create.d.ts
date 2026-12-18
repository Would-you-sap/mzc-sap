/**
 * FunctionModule create operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ICreateFunctionModuleParams } from './types';
/**
 * Create function module metadata
 * Low-level function - creates metadata without workflow logic
 */
export declare function create(connection: IAbapConnection, params: ICreateFunctionModuleParams): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map