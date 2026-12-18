"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdtRuntimeClient = void 0;
// Import log functions
const read_1 = require("../runtime/applicationLog/read");
const logs_1 = require("../runtime/atc/logs");
const activationGraph_1 = require("../runtime/ddic/activationGraph");
// Import ABAP debugger functions
const abap_1 = require("../runtime/debugger/abap");
// Import runtime dumps functions
const dumps_1 = require("../runtime/dumps");
// Import feed functions
const feeds_1 = require("../runtime/feeds");
// Import cross trace functions
const crossTrace_1 = require("../runtime/traces/crossTrace");
// Import profiler trace functions
const profiler_1 = require("../runtime/traces/profiler");
// Import ST05 trace functions
const st05_1 = require("../runtime/traces/st05");
class AdtRuntimeClient {
    connection;
    logger;
    constructor(connection, logger, options) {
        this.connection = connection;
        this.logger = logger ?? {
            debug: () => { },
            info: () => { },
            warn: () => { },
            error: () => { },
        };
        if (options?.enableAcceptCorrection !== undefined) {
            const { setAcceptCorrectionEnabled, wrapConnectionAcceptNegotiation, getAcceptCorrectionEnabled, } = require('../utils/acceptNegotiation');
            setAcceptCorrectionEnabled(options.enableAcceptCorrection);
            const shouldWrap = options.enableAcceptCorrection ?? getAcceptCorrectionEnabled();
            if (shouldWrap) {
                wrapConnectionAcceptNegotiation(this.connection, this.logger);
            }
        }
        else {
            const { getAcceptCorrectionEnabled, wrapConnectionAcceptNegotiation, } = require('../utils/acceptNegotiation');
            if (getAcceptCorrectionEnabled()) {
                wrapConnectionAcceptNegotiation(this.connection, this.logger);
            }
        }
    }
    // ============================================================================
    // Profiler Traces
    // ============================================================================
    /**
     * List ABAP profiler trace files
     *
     * @returns Axios response with list of trace files
     */
    async listProfilerTraceFiles() {
        return (0, profiler_1.listTraceFiles)(this.connection);
    }
    /**
     * Get ABAP profiler trace parameters
     *
     * @returns Axios response with trace parameters
     */
    async getProfilerTraceParameters() {
        return (0, profiler_1.getTraceParameters)(this.connection);
    }
    /**
     * Get trace parameters for callstack aggregation
     *
     * @returns Axios response with callstack aggregation parameters
     */
    async getProfilerTraceParametersForCallstack() {
        return (0, profiler_1.getTraceParametersForCallstack)(this.connection);
    }
    /**
     * Get trace parameters for AMDP trace
     *
     * @returns Axios response with AMDP trace parameters
     */
    async getProfilerTraceParametersForAmdp() {
        return (0, profiler_1.getTraceParametersForAmdp)(this.connection);
    }
    /**
     * Build profiler trace parameters XML payload.
     *
     * @param options - Trace parameters options
     * @returns XML payload used by ADT runtime trace parameters endpoint
     */
    buildProfilerTraceParametersXml(options = {}) {
        return (0, profiler_1.buildTraceParametersXml)(options);
    }
    /**
     * Create profiler trace parameters (returns response with profiler URI in headers).
     *
     * @param options - Trace parameters options
     * @returns Axios response from ADT endpoint
     */
    async createProfilerTraceParameters(options = {}) {
        return (0, profiler_1.createTraceParameters)(this.connection, options);
    }
    /**
     * Extract profiler URI from createProfilerTraceParameters response headers.
     *
     * @param response - ADT response from createProfilerTraceParameters
     * @returns Profiler URI usable as profilerId query parameter
     */
    extractProfilerIdFromResponse(response) {
        return (0, profiler_1.extractProfilerIdFromResponse)(response);
    }
    /**
     * Return default profiler parameters aligned with Eclipse defaults.
     */
    getDefaultProfilerTraceParameters() {
        return { ...profiler_1.DEFAULT_PROFILER_TRACE_PARAMETERS };
    }
    /**
     * Get profiler trace hitlist for a specific trace.
     *
     * @param traceIdOrUri - Trace ID or full trace URI
     * @param options - Optional filters
     * @returns Axios response with hitlist
     */
    async getProfilerTraceHitList(traceIdOrUri, options = {}) {
        return (0, profiler_1.getTraceHitList)(this.connection, traceIdOrUri, options);
    }
    /**
     * Get profiler trace statements for a specific trace.
     *
     * @param traceIdOrUri - Trace ID or full trace URI
     * @param options - Optional statement filters
     * @returns Axios response with statements
     */
    async getProfilerTraceStatements(traceIdOrUri, options = {}) {
        return (0, profiler_1.getTraceStatements)(this.connection, traceIdOrUri, options);
    }
    /**
     * Get profiler trace DB accesses for a specific trace.
     *
     * @param traceIdOrUri - Trace ID or full trace URI
     * @param options - Optional filters
     * @returns Axios response with DB accesses
     */
    async getProfilerTraceDbAccesses(traceIdOrUri, options = {}) {
        return (0, profiler_1.getTraceDbAccesses)(this.connection, traceIdOrUri, options);
    }
    /**
     * List ABAP profiler trace requests
     *
     * @returns Axios response with list of trace requests
     */
    async listProfilerTraceRequests() {
        return (0, profiler_1.listTraceRequests)(this.connection);
    }
    /**
     * Get trace requests filtered by URI
     *
     * @param uri - Object URI to filter by
     * @returns Axios response with filtered trace requests
     */
    async getProfilerTraceRequestsByUri(uri) {
        return (0, profiler_1.getTraceRequestsByUri)(this.connection, uri);
    }
    /**
     * List available object types for tracing
     *
     * @returns Axios response with list of object types
     */
    async listProfilerObjectTypes() {
        return (0, profiler_1.listObjectTypes)(this.connection);
    }
    /**
     * List available process types for tracing
     *
     * @returns Axios response with list of process types
     */
    async listProfilerProcessTypes() {
        return (0, profiler_1.listProcessTypes)(this.connection);
    }
    // ============================================================================
    // Cross Trace
    // ============================================================================
    /**
     * List cross traces
     *
     * @param options - Optional filters
     * @returns Axios response with list of traces
     */
    async listCrossTraces(options) {
        return (0, crossTrace_1.listCrossTraces)(this.connection, options);
    }
    /**
     * Get cross trace details
     *
     * @param traceId - Trace ID
     * @param includeSensitiveData - Whether to include sensitive data
     * @returns Axios response with trace details
     */
    async getCrossTrace(traceId, includeSensitiveData) {
        return (0, crossTrace_1.getCrossTrace)(this.connection, traceId, includeSensitiveData);
    }
    /**
     * Get cross trace records
     *
     * @param traceId - Trace ID
     * @returns Axios response with trace records
     */
    async getCrossTraceRecords(traceId) {
        return (0, crossTrace_1.getCrossTraceRecords)(this.connection, traceId);
    }
    /**
     * Get cross trace record content
     *
     * @param traceId - Trace ID
     * @param recordNumber - Record number
     * @returns Axios response with record content
     */
    async getCrossTraceRecordContent(traceId, recordNumber) {
        return (0, crossTrace_1.getCrossTraceRecordContent)(this.connection, traceId, recordNumber);
    }
    /**
     * Get cross trace activations
     *
     * @returns Axios response with trace activations
     */
    async getCrossTraceActivations() {
        return (0, crossTrace_1.getCrossTraceActivations)(this.connection);
    }
    // ============================================================================
    // ABAP Debugger
    // ============================================================================
    /**
     * Launch debugger session
     *
     * @param options - Debugger launch options
     * @returns Axios response with debugger session
     */
    async launchDebugger(options) {
        return (0, abap_1.launchDebugger)(this.connection, options);
    }
    /**
     * Stop debugger session
     *
     * @param options - Debugger stop options
     * @returns Axios response
     */
    async stopDebugger(options) {
        return (0, abap_1.stopDebugger)(this.connection, options);
    }
    /**
     * Get debugger session
     *
     * @param options - Debugger get options
     * @returns Axios response with debugger session
     */
    async getDebugger(options) {
        return (0, abap_1.getDebugger)(this.connection, options);
    }
    /**
     * Get memory sizes
     *
     * @param includeAbap - Include ABAP memory (optional)
     * @returns Axios response with memory sizes
     */
    async getDebuggerMemorySizes(includeAbap) {
        return (0, abap_1.getMemorySizes)(this.connection, includeAbap);
    }
    /**
     * Get system area
     *
     * @param systemarea - System area name
     * @param options - System area options
     * @returns Axios response with system area data
     */
    async getDebuggerSystemArea(systemarea, options) {
        return (0, abap_1.getSystemArea)(this.connection, systemarea, options);
    }
    /**
     * Synchronize breakpoints
     *
     * @param checkConflict - Check for conflicts (optional)
     * @returns Axios response with breakpoints
     */
    async synchronizeBreakpoints(checkConflict) {
        return (0, abap_1.synchronizeBreakpoints)(this.connection, checkConflict);
    }
    /**
     * Get breakpoint statements
     *
     * @returns Axios response with breakpoint statements
     */
    async getBreakpointStatements() {
        return (0, abap_1.getBreakpointStatements)(this.connection);
    }
    /**
     * Get breakpoint message types
     *
     * @returns Axios response with message types
     */
    async getBreakpointMessageTypes() {
        return (0, abap_1.getBreakpointMessageTypes)(this.connection);
    }
    /**
     * Get breakpoint conditions
     *
     * @returns Axios response with breakpoint conditions
     */
    async getBreakpointConditions() {
        return (0, abap_1.getBreakpointConditions)(this.connection);
    }
    /**
     * Validate breakpoints
     *
     * @returns Axios response with validation results
     */
    async validateBreakpoints() {
        return (0, abap_1.validateBreakpoints)(this.connection);
    }
    /**
     * Get VIT breakpoints
     *
     * @returns Axios response with VIT breakpoints
     */
    async getVitBreakpoints() {
        return (0, abap_1.getVitBreakpoints)(this.connection);
    }
    /**
     * Get variable max length
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param maxLength - Max length (optional)
     * @returns Axios response with max length
     */
    async getVariableMaxLength(variableName, part, maxLength) {
        return (0, abap_1.getVariableMaxLength)(this.connection, variableName, part, maxLength);
    }
    /**
     * Get variable subcomponents
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param component - Component name (optional)
     * @param line - Line number (optional)
     * @returns Axios response with subcomponents
     */
    async getVariableSubcomponents(variableName, part, component, line) {
        return (0, abap_1.getVariableSubcomponents)(this.connection, variableName, part, component, line);
    }
    /**
     * Get variable as CSV
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param options - CSV options
     * @returns Axios response with CSV data
     */
    async getVariableAsCsv(variableName, part, options) {
        return (0, abap_1.getVariableAsCsv)(this.connection, variableName, part, options);
    }
    /**
     * Get variable as JSON
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param options - JSON options
     * @returns Axios response with JSON data
     */
    async getVariableAsJson(variableName, part, options) {
        return (0, abap_1.getVariableAsJson)(this.connection, variableName, part, options);
    }
    /**
     * Get variable value statement
     *
     * @param variableName - Variable name
     * @param part - Variable part
     * @param options - Value statement options
     * @returns Axios response with value statement
     */
    async getVariableValueStatement(variableName, part, options) {
        return (0, abap_1.getVariableValueStatement)(this.connection, variableName, part, options);
    }
    /**
     * Execute debugger action
     *
     * @param action - Action name
     * @param value - Action value (optional)
     * @returns Axios response
     */
    async executeDebuggerAction(action, value) {
        return (0, abap_1.executeDebuggerAction)(this.connection, action, value);
    }
    /**
     * Get call stack
     *
     * @returns Axios response with call stack
     */
    async getCallStack() {
        return (0, abap_1.getCallStack)(this.connection);
    }
    /**
     * Insert watchpoint
     *
     * @param variableName - Variable name
     * @param condition - Watchpoint condition (optional)
     * @returns Axios response
     */
    async insertWatchpoint(variableName, condition) {
        return (0, abap_1.insertWatchpoint)(this.connection, variableName, condition);
    }
    /**
     * Get watchpoints
     *
     * @returns Axios response with watchpoints
     */
    async getWatchpoints() {
        return (0, abap_1.getWatchpoints)(this.connection);
    }
    /**
     * Execute batch request
     *
     * @param requests - Batch requests (XML body)
     * @returns Axios response with batch results
     */
    async executeBatchRequest(requests) {
        return (0, abap_1.executeBatchRequest)(this.connection, requests);
    }
    /**
     * Build multipart debugger batch payload from raw application/http parts.
     *
     * @param requests - Inner HTTP request parts for debugger batch
     * @returns Boundary and multipart body
     */
    buildDebuggerBatchPayload(requests) {
        return (0, abap_1.buildDebuggerBatchPayload)(requests);
    }
    /**
     * Build standard debugger batch payload: step operation + getStack.
     *
     * @param stepMethod - Step method to execute
     * @returns Boundary and multipart body
     */
    buildDebuggerStepWithStackBatchPayload(stepMethod) {
        return (0, abap_1.buildDebuggerStepWithStackBatchPayload)(stepMethod);
    }
    /**
     * Execute debugger step operation via multipart batch and fetch stack in the same batch.
     *
     * @param stepMethod - Step method to execute
     * @returns Axios response with multipart batch result
     */
    async executeDebuggerStepBatch(stepMethod) {
        return (0, abap_1.executeDebuggerStepBatch)(this.connection, stepMethod);
    }
    /**
     * Execute debugger stepInto via multipart batch with stack fetch.
     *
     * @returns Axios response with multipart batch result
     */
    async stepIntoDebuggerBatch() {
        return (0, abap_1.stepIntoDebuggerBatch)(this.connection);
    }
    /**
     * Execute debugger stepOut via multipart batch with stack fetch.
     *
     * @returns Axios response with multipart batch result
     */
    async stepOutDebuggerBatch() {
        return (0, abap_1.stepOutDebuggerBatch)(this.connection);
    }
    /**
     * Execute debugger continue via multipart batch with stack fetch.
     *
     * @returns Axios response with multipart batch result
     */
    async stepContinueDebuggerBatch() {
        return (0, abap_1.stepContinueDebuggerBatch)(this.connection);
    }
    // ============================================================================
    // Logs
    // ============================================================================
    /**
     * Get application log object properties
     *
     * @param objectName - Application log object name
     * @param options - Optional parameters
     * @returns Axios response with application log object properties
     */
    async getApplicationLogObject(objectName, options) {
        return (0, read_1.getApplicationLogObject)(this.connection, objectName, options);
    }
    /**
     * Get application log object source
     *
     * @param objectName - Application log object name
     * @param options - Optional parameters
     * @returns Axios response with application log object source
     */
    async getApplicationLogSource(objectName, options) {
        return (0, read_1.getApplicationLogSource)(this.connection, objectName, options);
    }
    /**
     * Validate application log object name
     *
     * @param objectName - Application log object name to validate
     * @returns Axios response with validation result
     */
    async validateApplicationLogName(objectName) {
        return (0, read_1.validateApplicationLogName)(this.connection, objectName);
    }
    /**
     * Get ATC check failure logs
     *
     * @param options - Optional filters
     * @returns Axios response with check failure logs
     */
    async getAtcCheckFailureLogs(options) {
        return (0, logs_1.getCheckFailureLogs)(this.connection, options);
    }
    /**
     * Get ATC execution log
     *
     * @param executionId - Execution ID
     * @returns Axios response with execution log
     */
    async getAtcExecutionLog(executionId) {
        return (0, logs_1.getExecutionLog)(this.connection, executionId);
    }
    // ============================================================================
    // DDIC Activation Graph Logs
    // ============================================================================
    /**
     * Get DDIC activation graph with logs
     *
     * @param options - Optional parameters
     * @returns Axios response with activation graph
     */
    async getDdicActivationGraph(options) {
        return (0, activationGraph_1.getActivationGraph)(this.connection, options);
    }
    // ============================================================================
    // ST05 Performance Trace
    // ============================================================================
    /**
     * Get ST05 trace state
     *
     * @returns Axios response with trace state
     */
    async getSt05TraceState() {
        return (0, st05_1.getSt05TraceState)(this.connection);
    }
    /**
     * Get ST05 trace directory
     *
     * @returns Axios response with trace directory information
     */
    async getSt05TraceDirectory() {
        return (0, st05_1.getSt05TraceDirectory)(this.connection);
    }
    // ============================================================================
    // Runtime Dumps (ABAP Short Dump Analysis)
    // ============================================================================
    /**
     * Build ADT runtime dumps query expression for user filtering.
     *
     * @example and( equals( user, CB9980000423 ) )
     */
    buildRuntimeDumpsUserQuery(user) {
        return (0, dumps_1.buildRuntimeDumpsUserQuery)(user);
    }
    /**
     * List runtime dumps feed.
     */
    async listRuntimeDumps(options = {}) {
        return (0, dumps_1.listRuntimeDumps)(this.connection, options);
    }
    /**
     * List runtime dumps filtered by user.
     */
    async listRuntimeDumpsByUser(user, options = {}) {
        return (0, dumps_1.listRuntimeDumpsByUser)(this.connection, user, options);
    }
    /**
     * Read a specific runtime dump by its dump ID.
     *
     * @param options.view Select dump representation:
     * - `default` -> `/sap/bc/adt/runtime/dump/{id}`
     * - `summary` -> `/sap/bc/adt/runtime/dump/{id}/summary`
     * - `formatted` -> `/sap/bc/adt/runtime/dump/{id}/formatted`
     */
    async getRuntimeDumpById(dumpId, options = {}) {
        return (0, dumps_1.getRuntimeDumpById)(this.connection, dumpId, options);
    }
    // ============================================================================
    // Feed Reader
    // ============================================================================
    /**
     * Get feeds
     *
     * @returns Axios response with feeds
     */
    async getFeeds() {
        return (0, feeds_1.getFeeds)(this.connection);
    }
    /**
     * Get feed variants
     *
     * @returns Axios response with feed variants
     */
    async getFeedVariants() {
        return (0, feeds_1.getFeedVariants)(this.connection);
    }
}
exports.AdtRuntimeClient = AdtRuntimeClient;
