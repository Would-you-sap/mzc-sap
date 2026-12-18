/**
 * View read operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IReadOptions } from '../shared/types';
/**
 * Get ABAP view metadata (without source code)
 */
export declare function getViewMetadata(connection: IAbapConnection, viewName: string, options?: IReadOptions): Promise<AxiosResponse>;
/**
 * Get ABAP view source code
 */
export declare function getViewSource(connection: IAbapConnection, viewName: string, version?: 'active' | 'inactive', options?: IReadOptions): Promise<AxiosResponse>;
/**
 * Get ABAP view (source code by default for backward compatibility)
 * @deprecated Use getViewSource() or getViewMetadata() instead
 */
export declare function getView(connection: IAbapConnection, viewName: string): Promise<AxiosResponse>;
/**
 * Get transport request for ABAP view
 * @param connection - SAP connection
 * @param viewName - View name
 * @returns Transport request information
 */
export declare function getViewTransport(connection: IAbapConnection, viewName: string, options?: IReadOptions): Promise<AxiosResponse>;
//# sourceMappingURL=read.d.ts.map