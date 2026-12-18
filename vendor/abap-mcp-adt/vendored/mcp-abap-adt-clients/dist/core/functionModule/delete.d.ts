/**
 * FunctionModule delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IDeleteFunctionModuleParams } from './types';
/**
 * Low-level: Check if function module can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteFunctionModuleParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete function module
 */
export declare function deleteFunctionModule(connection: IAbapConnection, params: IDeleteFunctionModuleParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map