/**
 * FunctionModule unlock operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Unlock function module
 */
export declare function unlockFunctionModule(connection: IAbapConnection, functionGroupName: string, functionModuleName: string, lockHandle: string): Promise<AxiosResponse>;
//# sourceMappingURL=unlock.d.ts.map