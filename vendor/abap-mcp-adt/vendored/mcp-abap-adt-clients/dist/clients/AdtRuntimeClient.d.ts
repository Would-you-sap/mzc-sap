/**
 * AdtRuntimeClient - Runtime Operations Client
 *
 * Provides access to runtime-related ADT operations:
 * - Profiler traces
 * - ABAP debugger operations
 * - Logs analysis
 * - Feed reader operations
 *
 * This is a standalone client for runtime operations, similar to AdtClient.
 * Experimental runtime APIs (for example AMDP debugger) are provided separately
 * in AdtRuntimeClientExperimental.
 *
 * Usage:
 * ```typescript
 * import { AdtRuntimeClient } from '@mzc-sap/mcp-abap-adt-clients';
 *
 * const client = new AdtRuntimeClient(connection, logger);
 *
 * // Profiler traces
 * const traceFiles = await client.listProfilerTraceFiles();
 * const traceParams = await client.getProfilerTraceParameters();
 *
 * // Debugging
 * await client.launchDebugger({ debuggingMode: 'external' });
 * const callStack = await client.getCallStack();
 *
 * // Logs
 * const appLog = await client.getApplicationLogObject('Z_MY_LOG');
 * const atcLogs = await client.getAtcCheckFailureLogs();
 * ```
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import { type IGetApplicationLogObjectOptions, type IGetApplicationLogSourceOptions } from '../runtime/applicationLog/read';
import { type IGetCheckFailureLogsOptions } from '../runtime/atc/logs';
import { type IGetActivationGraphOptions } from '../runtime/ddic/activationGraph';
import { type IAbapDebuggerStepMethod, type IDebuggerBatchPayload, type IGetDebuggerOptions, type IGetSystemAreaOptions, type IGetVariableAsCsvOptions, type IGetVariableAsJsonOptions, type IGetVariableValueStatementOptions, type ILaunchDebuggerOptions, type IStopDebuggerOptions } from '../runtime/debugger/abap';
import { type IRuntimeDumpReadOptions, type IRuntimeDumpsListOptions } from '../runtime/dumps';
import { type IListCrossTracesOptions } from '../runtime/traces/crossTrace';
import { type IProfilerTraceDbAccessesOptions, type IProfilerTraceHitListOptions, type IProfilerTraceParameters, type IProfilerTraceStatementsOptions } from '../runtime/traces/profiler';
export declare class AdtRuntimeClient {
    protected connection: IAbapConnection;
    protected logger?: ILogger;
    constructor(connection: IAbapConnection, logger?: ILogger, options?: {
        enableAcceptCorrection?: boolean;
    });
    /**
     * List ABAP profiler trace files
     *
     * @returns Axios response with list of trace files
     */
    listProfilerTraceFiles(): Promise<AxiosResponse>;
    /**
     * Get ABAP profiler trace parameters
     *
     * @returns Axios response with trace parameters
     */
    getProfilerTraceParameters(): Promise<AxiosResponse>;
    /**
     * Get trace parameters for callstack aggregation
     *
     * @returns Axios response with callstack aggregation parameters
     */
    getProfilerTraceParametersForCallstack(): Promise<AxiosResponse>;
    /**
     * Get trace parameters for AMDP trace
     *
     * @returns Axios response with AMDP trace parameters
     */
    getProfilerTraceParametersForAmdp(): Promise<AxiosResponse>;
    /**
     * Build profiler trace parameters XML payload.
     *
     * @param options - Trace parameters options
     * @returns XML payload used by ADT runtime trace parameters endpoint
     */
    buildProfilerTraceParametersXml(options?: IProfilerTraceParameters): string;
    /**
     * Create profiler trace parameters (returns response with profiler URI in headers).
     *
     * @param options - Trace parameters options
     * @returns Axios response from ADT endpoint
     */
    createProfilerTraceParameters(options?: IProfilerTraceParameters): Promise<AxiosResponse>;
    /**
     * Extract profiler URI from createProfilerTraceParameters response headers.
     *
     * @param response - ADT response from createProfilerTraceParameters
     * @returns Profiler URI usable as profilerId query parameter
     */
    extractProfilerIdFromResponse(response: AxiosResponse): string | undefined;
    /**
     * Return default profiler parameters aligned with Eclipse defaults.
     */
    getDefaultProfilerTraceParameters(): Omit<IProfilerTraceParameters, 'description'>;
    /**
     * Get profiler trace hitlist for a specific trace.
     *
     * @param traceIdOrUri - Trace ID or full trace URI
     * @param options - Optional filters
     * @returns Axios response with hitlist
     */
    getProfilerTraceHitList(traceIdOrUri: string, options?: IProfilerTraceHitListOptions): Promise<AxiosResponse>;
    /**
     * Get profiler trace statements for a specific trace.
     *
     * @param traceIdOrUri - Trace ID or full trace URI
     * @param options - Optional statement filters
     * @returns Axios response with statements
     */
    getProfilerTraceStatements(traceIdOrUri: string, options?: IProfilerTraceStatementsOptions): Promise<AxiosResponse>;
    /**
     * Get profiler trace DB accesses for a specific trace.
     *
     * @param traceIdOrUri - Trace ID or full trace URI
     * @param options - Optional filters
     * @returns Axios response with DB accesses
     */
    getProfilerTraceDbAccesses(traceIdOrUri: string, options?: IProfilerTraceDbAccessesOptions): Promise<AxiosResponse>;
    /**
     * List ABAP profiler trace requests
     *
     * @returns Axios response with list of trace requests
     */
    listProfilerTraceRequests(): Promise<AxiosResponse>;
    /**
     * Get trace requests filtered by URI
     *
     * @param uri - Object URI to filter by
     * @returns Axios response with filtered trace requests
     */
    getProfilerTraceRequestsByUri(uri: string): Promise<AxiosResponse>;
    /**
     * List available object types for tracing
     *
     * @returns Axios response with list of object types
     */
    listProfilerObjectTypes(): Promise<AxiosResponse>;
    /**
     * List available process types for tracing
     *
     * @returns Axios response with list of process types
     */
    listProfilerProcessTypes(): Promise<AxiosResponse>;
    /**
     * List cross traces
     *
     * @param options - Optional filters
     * @returns Axios response with list of traces
     */
    listCrossTraces(options?: IListCrossTracesOptions): Promise<AxiosResponse>;
    /**
     * Get cross trace details
     *
     * @param traceId - Trace ID
     * @param includeSensitiveData - Whether to include sensitive data
     * @returns Axios response with trace details
     */
    getCrossTrace(traceId: string, includeSensitiveData?: boolean): Promise<AxiosResponse>;
    /**
     * Get cross trace records
     *
     * @param traceId - Trace ID
     * @returns Axios response with trace records
     */
    getCrossTraceRecords(traceId: string): Promise<AxiosResponse>;
    /**
     * Get cross trace record content
     *
     * @param traceId - Trace ID
     * @param recordNumber - Record number
     * @returns Axios response with record content
     */
    getCrossTraceRecordContent(traceId: string, recordNumber: number): Promise<AxiosResponse>;
    /**
     * Get cross trace activations
     *
     * @returns Axios response with trace activations
     */
    getCrossTraceActivations(): Promise<AxiosResponse>;
    /**
     * Launch debugger session
     *
     * @param options - Debugger launch options
     * @returns Axios response with debugger session
     */
    launchDebugger(options?: ILaunchDebuggerOptions): Promise<AxiosResponse>;
    /**
     * Stop debugger session
     *
     * @param options - Debugger stop options
     * @returns Axios response
     */
    stopDebugger(options?: IStopDebuggerOptions): Promise<AxiosResponse>;
    /**
     * Get debugger session
     *
     * @param options - Debugger get options
     * @returns Axios response with debugger session
     */
    getDebugger(options?: IGetDebuggerOptions): Promise<AxiosResponse>;
    /**
     * Get memory sizes
     *
     * @param includeAbap - Include ABAP memory (optional)
     * @returns Axios response with memory sizes
     */
    getDebuggerMemorySizes(includeAbap?: boolean): Promise<AxiosResponse>;
    /**
     * Get system area
     *
     * @param systemarea - System area name
     * @param options - System area options
     * @returns Axios response with system area data
     */
    getDebuggerSystemArea(systemarea: string, options?: IGetSystemAreaOptions): Promise<AxiosResponse>;
    /**
     * Synchronize breakpoints
     *
     * @param checkConflict - Check for conflicts (optional)
     * @returns Axios response with breakpoints
     */
    synchronizeBreakpoints(checkConflict?: boolean): Promise<AxiosResponse>;
    /**
     * Get breakpoint statements
     *
     * @returns Axios response with breakpoint statements
     */
    getBreakpointStatements(): Promise<AxiosResponse>;
    /**
     * Get breakpoint message types
     *
     * @returns Axios response with message types
     */
    getBreakpointMessageTypes(): Promise<AxiosResponse>;
    /**
     * Get breakpoint conditions
     *
     * @returns Axios response with breakpoint conditions
     */
    getBreakpointConditions(): Promise<AxiosResponse>;
    /**
     * Validate breakpoints
     *
     * @returns Axios response with validation results
     */
    validateBreakpoints(): Promise<AxiosResponse>;
    /**
     * Get VIT breakpoints
     *
     * @returns Axios response with VIT breakpoints
     */
    getVitBreakpoints(): Promise<AxiosResponse>;
    /**
     * Get variable max length
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param maxLength - Max length (optional)
     * @returns Axios response with max length
     */
    getVariableMaxLength(variableName: string, part: string, maxLength?: number): Promise<AxiosResponse>;
    /**
     * Get variable subcomponents
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param component - Component name (optional)
     * @param line - Line number (optional)
     * @returns Axios response with subcomponents
     */
    getVariableSubcomponents(variableName: string, part: string, component?: string, line?: number): Promise<AxiosResponse>;
    /**
     * Get variable as CSV
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param options - CSV options
     * @returns Axios response with CSV data
     */
    getVariableAsCsv(variableName: string, part: string, options?: IGetVariableAsCsvOptions): Promise<AxiosResponse>;
    /**
     * Get variable as JSON
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param options - JSON options
     * @returns Axios response with JSON data
     */
    getVariableAsJson(variableName: string, part: string, options?: IGetVariableAsJsonOptions): Promise<AxiosResponse>;
    /**
     * Get variable value statement
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param options - Value statement options
     * @returns Axios response with value statement
     */
    getVariableValueStatement(variableName: string, part: string, options?: IGetVariableValueStatementOptions): Promise<AxiosResponse>;
    /**
     * Execute debugger action
     *
     * @param action - Action name
     * @param value - Action value (optional)
     * @returns Axios response
     */
    executeDebuggerAction(action: string, value?: string): Promise<AxiosResponse>;
    /**
     * Get call stack
     *
     * @returns Axios response with call stack
     */
    getCallStack(): Promise<AxiosResponse>;
    /**
     * Insert watchpoint
     *
     * @param variableName - Variable name
     * @param condition - Watchpoint condition (optional)
     * @returns Axios response
     */
    insertWatchpoint(variableName: string, condition?: string): Promise<AxiosResponse>;
    /**
     * Get watchpoints
     *
     * @returns Axios response with watchpoints
     */
    getWatchpoints(): Promise<AxiosResponse>;
    /**
     * Execute batch request
     *
     * @param requests - Batch requests (XML body)
     * @returns Axios response with batch results
     */
    executeBatchRequest(requests: string): Promise<AxiosResponse>;
    /**
     * Build multipart debugger batch payload from raw application/http parts.
     *
     * @param requests - Inner HTTP request parts for debugger batch
     * @returns Boundary and multipart body
     */
    buildDebuggerBatchPayload(requests: string[]): IDebuggerBatchPayload;
    /**
     * Build standard debugger batch payload: step operation + getStack.
     *
     * @param stepMethod - Step method to execute
     * @returns Boundary and multipart body
     */
    buildDebuggerStepWithStackBatchPayload(stepMethod: IAbapDebuggerStepMethod): IDebuggerBatchPayload;
    /**
     * Execute debugger step operation via multipart batch and fetch stack in the same batch.
     *
     * @param stepMethod - Step method to execute
     * @returns Axios response with multipart batch result
     */
    executeDebuggerStepBatch(stepMethod: IAbapDebuggerStepMethod): Promise<AxiosResponse>;
    /**
     * Execute debugger stepInto via multipart batch with stack fetch.
     *
     * @returns Axios response with multipart batch result
     */
    stepIntoDebuggerBatch(): Promise<AxiosResponse>;
    /**
     * Execute debugger stepOut via multipart batch with stack fetch.
     *
     * @returns Axios response with multipart batch result
     */
    stepOutDebuggerBatch(): Promise<AxiosResponse>;
    /**
     * Execute debugger continue via multipart batch with stack fetch.
     *
     * @returns Axios response with multipart batch result
     */
    stepContinueDebuggerBatch(): Promise<AxiosResponse>;
    /**
     * Get application log object properties
     *
     * @param objectName - Application log object name
     * @param options - Optional parameters
     * @returns Axios response with application log object properties
     */
    getApplicationLogObject(objectName: string, options?: IGetApplicationLogObjectOptions): Promise<AxiosResponse>;
    /**
     * Get application log object source
     *
     * @param objectName - Application log object name
     * @param options - Optional parameters
     * @returns Axios response with application log object source
     */
    getApplicationLogSource(objectName: string, options?: IGetApplicationLogSourceOptions): Promise<AxiosResponse>;
    /**
     * Validate application log object name
     *
     * @param objectName - Application log object name to validate
     * @returns Axios response with validation result
     */
    validateApplicationLogName(objectName: string): Promise<AxiosResponse>;
    /**
     * Get ATC check failure logs
     *
     * @param options - Optional filters
     * @returns Axios response with check failure logs
     */
    getAtcCheckFailureLogs(options?: IGetCheckFailureLogsOptions): Promise<AxiosResponse>;
    /**
     * Get ATC execution log
     *
     * @param executionId - Execution ID
     * @returns Axios response with execution log
     */
    getAtcExecutionLog(executionId: string): Promise<AxiosResponse>;
    /**
     * Get DDIC activation graph with logs
     *
     * @param options - Optional parameters
     * @returns Axios response with activation graph
     */
    getDdicActivationGraph(options?: IGetActivationGraphOptions): Promise<AxiosResponse>;
    /**
     * Get ST05 trace state
     *
     * @returns Axios response with trace state
     */
    getSt05TraceState(): Promise<AxiosResponse>;
    /**
     * Get ST05 trace directory
     *
     * @returns Axios response with trace directory information
     */
    getSt05TraceDirectory(): Promise<AxiosResponse>;
    /**
     * Build ADT runtime dumps query expression for user filtering.
     *
     * @example and( equals( user, CB9980000423 ) )
     */
    buildRuntimeDumpsUserQuery(user?: string): string | undefined;
    /**
     * List runtime dumps feed.
     */
    listRuntimeDumps(options?: IRuntimeDumpsListOptions): Promise<AxiosResponse>;
    /**
     * List runtime dumps filtered by user.
     */
    listRuntimeDumpsByUser(user?: string, options?: Omit<IRuntimeDumpsListOptions, 'query'>): Promise<AxiosResponse>;
    /**
     * Read a specific runtime dump by its dump ID.
     *
     * @param options.view Select dump representation:
     * - `default` -> `/sap/bc/adt/runtime/dump/{id}`
     * - `summary` -> `/sap/bc/adt/runtime/dump/{id}/summary`
     * - `formatted` -> `/sap/bc/adt/runtime/dump/{id}/formatted`
     */
    getRuntimeDumpById(dumpId: string, options?: IRuntimeDumpReadOptions): Promise<AxiosResponse>;
    /**
     * Get feeds
     *
     * @returns Axios response with feeds
     */
    getFeeds(): Promise<AxiosResponse>;
    /**
     * Get feed variants
     *
     * @returns Axios response with feed variants
     */
    getFeedVariants(): Promise<AxiosResponse>;
}
//# sourceMappingURL=AdtRuntimeClient.d.ts.map