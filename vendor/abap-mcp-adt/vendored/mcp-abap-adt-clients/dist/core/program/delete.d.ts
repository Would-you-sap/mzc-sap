/**
 * Program delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IDeleteProgramParams } from './types';
/**
 * Low-level: Check if program can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: IDeleteProgramParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete program
 */
export declare function deleteProgram(connection: IAbapConnection, params: IDeleteProgramParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map