/**
 * FunctionGroup create operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IAdtContentTypes } from '../shared/contentTypes';
import type { ICreateFunctionGroupParams } from './types';
/**
 * Create function group metadata via POST
 * Low-level function - creates function group without workflow logic
 */
export declare function create(connection: IAbapConnection, params: ICreateFunctionGroupParams, logger?: ILogger, contentTypes?: IAdtContentTypes): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map