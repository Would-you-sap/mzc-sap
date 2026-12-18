/**
 * Search operations for ABAP objects
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ISearchObjectsParams } from './types';
/**
 * Search for ABAP objects by name pattern
 *
 * @param connection - ABAP connection
 * @param params - Search parameters
 * @returns Search results
 */
export declare function searchObjects(connection: IAbapConnection, params: ISearchObjectsParams): Promise<AxiosResponse>;
//# sourceMappingURL=search.d.ts.map