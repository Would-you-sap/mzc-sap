import type { IAdtResponse as AxiosResponse, IAbapConnection, IExecutor, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import { type IProfilerTraceParameters } from '../../runtime/traces/profiler';
export interface IClassExecutionTarget {
    className: string;
}
export interface IClassExecuteWithProfilerOptions {
    profilerId: string;
}
export interface IClassExecuteWithProfilingOptions {
    profilerParameters?: IProfilerTraceParameters;
    traceLookupUris?: string[];
}
export interface IClassExecuteWithProfilingResult {
    response: AxiosResponse;
    profilerId: string;
    traceId: string;
    traceRequestsResponse: AxiosResponse;
}
export interface IClassExecutor extends IExecutor<IClassExecutionTarget, AxiosResponse, IClassExecuteWithProfilerOptions, IClassExecuteWithProfilingOptions, IClassExecuteWithProfilingResult> {
}
export declare class ClassExecutor implements IClassExecutor {
    private readonly connection;
    private readonly logger?;
    constructor(connection: IAbapConnection, logger?: ILogger);
    run(target: IClassExecutionTarget): Promise<AxiosResponse>;
    runWithProfiler(target: IClassExecutionTarget, options: IClassExecuteWithProfilerOptions): Promise<AxiosResponse>;
    runWithProfiling(target: IClassExecutionTarget, options?: IClassExecuteWithProfilingOptions): Promise<IClassExecuteWithProfilingResult>;
    private runWithProfilerId;
}
//# sourceMappingURL=ClassExecutor.d.ts.map