/**
 * Package create operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ICreatePackageParams } from './types';
/**
 * Create ABAP package via single ADT POST (no validation or follow-up checks).
 */
export declare function createPackage(connection: IAbapConnection, params: ICreatePackageParams): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map