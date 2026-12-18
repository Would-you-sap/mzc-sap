/**
 * ABAP Cross Trace
 *
 * Provides functions for managing ABAP cross traces:
 * - List traces with filters
 * - Get trace details (with optional sensitive data)
 * - Get trace records
 * - Get record content
 * - Get trace activations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * List traces options
 */
export interface IListCrossTracesOptions {
    traceUser?: string;
    actCreateUser?: string;
    actChangeUser?: string;
}
/**
 * List cross traces
 *
 * @param connection - ABAP connection
 * @param options - Optional filters
 * @returns Axios response with list of traces
 */
export declare function listCrossTraces(connection: IAbapConnection, options?: IListCrossTracesOptions): Promise<AxiosResponse>;
/**
 * Get trace details
 *
 * @param connection - ABAP connection
 * @param traceId - Trace ID
 * @param includeSensitiveData - Whether to include sensitive data
 * @returns Axios response with trace details
 */
export declare function getCrossTrace(connection: IAbapConnection, traceId: string, includeSensitiveData?: boolean): Promise<AxiosResponse>;
/**
 * Get trace records
 *
 * @param connection - ABAP connection
 * @param traceId - Trace ID
 * @returns Axios response with trace records
 */
export declare function getCrossTraceRecords(connection: IAbapConnection, traceId: string): Promise<AxiosResponse>;
/**
 * Get trace record content
 *
 * @param connection - ABAP connection
 * @param traceId - Trace ID
 * @param recordNumber - Record number
 * @returns Axios response with record content
 */
export declare function getCrossTraceRecordContent(connection: IAbapConnection, traceId: string, recordNumber: number): Promise<AxiosResponse>;
/**
 * Get trace activations
 *
 * @param connection - ABAP connection
 * @returns Axios response with trace activations
 */
export declare function getCrossTraceActivations(connection: IAbapConnection): Promise<AxiosResponse>;
//# sourceMappingURL=crossTrace.d.ts.map