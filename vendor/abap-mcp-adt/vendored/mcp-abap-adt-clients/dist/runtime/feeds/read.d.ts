/**
 * Feed Reader
 *
 * Provides functions for accessing feed repository:
 * - Get feeds
 * - Get feed variants
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Get feeds
 *
 * @param connection - ABAP connection
 * @returns Axios response with feeds
 */
export declare function getFeeds(connection: IAbapConnection): Promise<AxiosResponse>;
/**
 * Get feed variants
 *
 * @param connection - ABAP connection
 * @returns Axios response with feed variants
 */
export declare function getFeedVariants(connection: IAbapConnection): Promise<AxiosResponse>;
//# sourceMappingURL=read.d.ts.map