/**
 * Program create operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IAdtContentTypes } from '../shared/contentTypes';
import type { ICreateProgramParams } from './types';
/**
 * Low-level: Create program object with metadata (POST)
 * Does NOT lock/upload/activate - just creates the object
 */
export declare function create(connection: IAbapConnection, args: ICreateProgramParams, contentTypes?: IAdtContentTypes): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map