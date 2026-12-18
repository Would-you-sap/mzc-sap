/**
 * Structure create operations
 * NOTE: Caller should call connection.setSessionType("stateful") before creating
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ICreateStructureParams } from './types';
/**
 * Create empty structure metadata via POST
 * Low-level function - creates metadata without DDL content
 */
export declare function create(connection: IAbapConnection, params: ICreateStructureParams): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map