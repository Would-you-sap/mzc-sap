/**
 * Package validation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ICreatePackageParams } from './types';
/**
 * Step 1: Validate package parameters (basic check)
 * Returns raw response from ADT - consumer decides how to interpret it
 */
export declare function validatePackageBasic(connection: IAbapConnection, args: ICreatePackageParams): Promise<AxiosResponse>;
/**
 * Step 3: Full validation with transport layer
 * Returns raw response from ADT - consumer decides how to interpret it
 */
export declare function validatePackageFull(connection: IAbapConnection, args: ICreatePackageParams, swcomp: string, transportLayer: string): Promise<AxiosResponse>;
//# sourceMappingURL=validation.d.ts.map