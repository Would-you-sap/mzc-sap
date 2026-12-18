import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IReadOptions } from '../shared/types';
/**
 * Get access control metadata
 */
export declare function getAccessControl(connection: IAbapConnection, accessControlName: string, version?: 'active' | 'inactive' | 'workingArea', options?: IReadOptions, logger?: ILogger): Promise<AxiosResponse>;
/**
 * Get access control source code
 */
export declare function getAccessControlSource(connection: IAbapConnection, accessControlName: string, version?: 'active' | 'inactive' | 'workingArea', options?: IReadOptions, logger?: ILogger): Promise<AxiosResponse>;
/**
 * Get access control transport info
 */
export declare function getAccessControlTransport(connection: IAbapConnection, accessControlName: string, options?: IReadOptions): Promise<AxiosResponse>;
//# sourceMappingURL=read.d.ts.map