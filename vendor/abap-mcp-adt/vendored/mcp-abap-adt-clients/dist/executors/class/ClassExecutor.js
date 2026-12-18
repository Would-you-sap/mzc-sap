"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClassExecutor = void 0;
const run_1 = require("../../core/class/run");
const profiler_1 = require("../../runtime/traces/profiler");
const internalUtils_1 = require("../../utils/internalUtils");
const timeouts_1 = require("../../utils/timeouts");
class ClassExecutor {
    connection;
    logger;
    constructor(connection, logger) {
        this.connection = connection;
        this.logger = logger;
    }
    async run(target) {
        if (!target.className) {
            throw new Error('Class name is required');
        }
        return (0, run_1.runClass)(this.connection, target.className, true);
    }
    async runWithProfiler(target, options) {
        if (!target.className) {
            throw new Error('Class name is required');
        }
        if (!options.profilerId) {
            throw new Error('profilerId is required');
        }
        return this.runWithProfilerId(target.className, options.profilerId);
    }
    async runWithProfiling(target, options = {}) {
        if (!target.className) {
            throw new Error('Class name is required');
        }
        const parametersResponse = await (0, profiler_1.createTraceParameters)(this.connection, options.profilerParameters);
        const profilerId = (0, profiler_1.extractProfilerIdFromResponse)(parametersResponse);
        if (!profilerId) {
            throw new Error('Failed to extract profilerId from trace parameters response');
        }
        const response = await this.runWithProfilerId(target.className, profilerId);
        const lookupUris = [
            ...(options.traceLookupUris ?? []),
            `/sap/bc/adt/oo/classrun/${target.className}`,
            `/sap/bc/adt/oo/classrun/${(0, internalUtils_1.encodeSapObjectName)(target.className).toUpperCase()}`,
        ];
        let traceRequestsResponse;
        for (const uri of lookupUris) {
            if (!uri) {
                continue;
            }
            try {
                const current = await (0, profiler_1.getTraceRequestsByUri)(this.connection, uri);
                const traceId = (0, profiler_1.extractTraceIdFromTraceRequestsResponse)(current);
                if (traceId) {
                    return {
                        response,
                        profilerId,
                        traceId,
                        traceRequestsResponse: current,
                    };
                }
                traceRequestsResponse = current;
            }
            catch (error) {
                this.logger?.debug?.('Trace lookup by URI failed, trying next URI', {
                    className: target.className,
                    uri,
                    error: error instanceof Error ? error.message : String(error),
                });
            }
        }
        let fallbackResponse;
        let fallbackTraceId;
        try {
            fallbackResponse = await (0, profiler_1.listTraceRequests)(this.connection);
            fallbackTraceId =
                (0, profiler_1.extractTraceIdFromTraceRequestsResponse)(fallbackResponse);
        }
        catch (error) {
            this.logger?.debug?.('Trace requests list failed, trying trace files', {
                className: target.className,
                error: error instanceof Error ? error.message : String(error),
            });
        }
        if (!fallbackTraceId) {
            try {
                const filesResponse = await (0, profiler_1.listTraceFiles)(this.connection);
                fallbackTraceId =
                    (0, profiler_1.extractTraceIdFromTraceRequestsResponse)(filesResponse);
                if (fallbackTraceId) {
                    fallbackResponse = filesResponse;
                }
            }
            catch (error) {
                this.logger?.debug?.('Trace files list also failed', {
                    className: target.className,
                    error: error instanceof Error ? error.message : String(error),
                });
            }
        }
        if (!fallbackTraceId) {
            this.logger?.warn?.('Fallback trace response did not contain trace id', {
                className: target.className,
            });
            throw new Error(`Failed to resolve traceId after profiled execution for class ${target.className}`);
        }
        return {
            response,
            profilerId,
            traceId: fallbackTraceId,
            traceRequestsResponse: traceRequestsResponse ?? fallbackResponse,
        };
    }
    async runWithProfilerId(className, profilerId) {
        const encodedProfilerId = encodeURIComponent(profilerId);
        return this.connection.makeAdtRequest({
            url: `/sap/bc/adt/oo/classrun/${className}?profilerId=${encodedProfilerId}`,
            method: 'POST',
            timeout: (0, timeouts_1.getTimeout)('default'),
            headers: {
                Accept: 'text/plain',
                'X-sap-adt-profiling': 'server-time',
            },
        });
    }
}
exports.ClassExecutor = ClassExecutor;
