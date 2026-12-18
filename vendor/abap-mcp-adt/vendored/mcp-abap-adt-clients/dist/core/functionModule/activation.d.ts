/**
 * FunctionModule activation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate function module
 */
export declare function activateFunctionModule(connection: IAbapConnection, functionGroupName: string, functionModuleName: string): Promise<AxiosResponse>;
//# sourceMappingURL=activation.d.ts.map