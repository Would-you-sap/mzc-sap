/**
 * Virtual folders operations for ABAP objects
 *
 * Retrieves hierarchical virtual folder contents from ADT information system.
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IGetVirtualFoldersContentsParams } from './types';
/**
 * Fetch virtual folder contents for hierarchical browsing.
 *
 * Endpoint: POST /sap/bc/adt/repository/informationsystem/virtualfolders/contents
 */
export declare function getVirtualFoldersContents(connection: IAbapConnection, params: IGetVirtualFoldersContentsParams): Promise<AxiosResponse>;
//# sourceMappingURL=virtualFolders.d.ts.map