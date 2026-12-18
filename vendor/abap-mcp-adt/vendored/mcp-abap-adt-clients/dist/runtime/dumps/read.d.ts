/**
 * Runtime Dumps (ABAP Short Dump Analysis)
 *
 * Provides functions for reading ABAP runtime dumps via ADT endpoints:
 * - List dumps feed with paging/query options
 * - List dumps by user
 * - Read dump by ID (default/summary/formatted view)
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface IRuntimeDumpsListOptions {
    query?: string;
    inlinecount?: 'allpages' | 'none';
    top?: number;
    skip?: number;
    orderby?: string;
}
export type IRuntimeDumpReadView = 'default' | 'summary' | 'formatted';
export interface IRuntimeDumpReadOptions {
    view?: IRuntimeDumpReadView;
}
/**
 * Build ADT runtime dumps query expression for user filtering.
 *
 * @example and( equals( user, CB9980000423 ) )
 */
export declare function buildRuntimeDumpsUserQuery(user?: string): string | undefined;
/**
 * List runtime dumps feed.
 */
export declare function listRuntimeDumps(connection: IAbapConnection, options?: IRuntimeDumpsListOptions): Promise<AxiosResponse>;
/**
 * List runtime dumps filtered by user.
 */
export declare function listRuntimeDumpsByUser(connection: IAbapConnection, user?: string, options?: Omit<IRuntimeDumpsListOptions, 'query'>): Promise<AxiosResponse>;
/**
 * Read a specific runtime dump by its dump ID.
 */
export declare function getRuntimeDumpById(connection: IAbapConnection, dumpId: string, options?: IRuntimeDumpReadOptions): Promise<AxiosResponse>;
//# sourceMappingURL=read.d.ts.map