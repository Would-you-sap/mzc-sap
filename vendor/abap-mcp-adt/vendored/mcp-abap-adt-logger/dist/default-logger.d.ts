/**
 * Default logger implementation
 * Controls output based on AUTH_LOG_LEVEL environment variable:
 * - error: only errors
 * - warn: errors and warnings
 * - info: errors, warnings, and info (default)
 * - debug: all messages
 *
 * Uses process.stdout/stderr for clean output without stack traces
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import { LogLevel } from '@mzc-sap/mcp-abap-adt-interfaces';
export declare class DefaultLogger implements ILogger {
    private readonly logLevel;
    constructor(logLevel?: LogLevel);
    info(message: string, meta?: unknown): void;
    debug(message: string, meta?: unknown): void;
    error(message: string, meta?: unknown): void;
    warn(message: string, meta?: unknown): void;
}
