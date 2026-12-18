/**
 * PinoLogger - Structured logging using Pino (optional dependency)
 *
 * If pino is not installed, falls back to DefaultLogger behavior.
 *
 * Install pino: npm install pino pino-pretty
 *
 * Usage:
 * ```typescript
 * import { PinoLogger } from '@mzc-sap/mcp-abap-adt-logger';
 * const logger = new PinoLogger();
 * logger.info('Test message');
 * ```
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import { LogLevel } from '@mzc-sap/mcp-abap-adt-interfaces';
export declare class PinoLogger implements ILogger {
    private pinoLogger;
    private logLevel;
    private fallbackLogger;
    constructor(logLevel?: LogLevel);
    private logLevelToPinoLevel;
    info(message: string, meta?: unknown): void;
    debug(message: string, meta?: unknown): void;
    warn(message: string, meta?: unknown): void;
    error(message: string, meta?: unknown): void;
}
