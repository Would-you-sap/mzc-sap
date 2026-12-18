"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PinoLogger = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
const default_logger_1 = require("./default-logger");
const types_1 = require("./types");
class PinoLogger {
    pinoLogger;
    logLevel;
    fallbackLogger;
    constructor(logLevel) {
        this.logLevel = logLevel ?? (0, types_1.getLogLevel)();
        this.fallbackLogger = new default_logger_1.DefaultLogger(this.logLevel);
        try {
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const pino = require('pino');
            const isDev = process.env.NODE_ENV !== 'production';
            this.pinoLogger = pino({
                level: this.logLevelToPinoLevel(this.logLevel),
                redact: ['password', 'token', 'headers.authorization'],
                transport: isDev
                    ? {
                        target: 'pino-pretty',
                        options: {
                            colorize: true,
                        },
                    }
                    : undefined,
            });
        }
        catch (error) {
            this.pinoLogger = null;
            // Log error in development for debugging
            if (process.env.NODE_ENV !== 'production') {
                console.error('PinoLogger initialization error:', error?.message || error);
            }
        }
    }
    logLevelToPinoLevel(level) {
        switch (level) {
            case mcp_abap_adt_interfaces_1.LogLevel.ERROR:
                return 'error';
            case mcp_abap_adt_interfaces_1.LogLevel.WARN:
                return 'warn';
            case mcp_abap_adt_interfaces_1.LogLevel.INFO:
                return 'info';
            case mcp_abap_adt_interfaces_1.LogLevel.DEBUG:
                return 'debug';
            default:
                return 'info';
        }
    }
    info(message, meta) {
        if (this.logLevel < mcp_abap_adt_interfaces_1.LogLevel.INFO)
            return;
        if (this.pinoLogger) {
            const iconMessage = `ℹ️ ${message}`;
            if (meta) {
                this.pinoLogger.info(meta, iconMessage);
            }
            else {
                this.pinoLogger.info(iconMessage);
            }
        }
        else {
            this.fallbackLogger.info(message, meta);
        }
    }
    debug(message, meta) {
        if (this.logLevel < mcp_abap_adt_interfaces_1.LogLevel.DEBUG)
            return;
        if (this.pinoLogger) {
            const iconMessage = `🐛 ${message}`;
            if (meta) {
                this.pinoLogger.debug(meta, iconMessage);
            }
            else {
                this.pinoLogger.debug(iconMessage);
            }
        }
        else {
            this.fallbackLogger.debug(message, meta);
        }
    }
    warn(message, meta) {
        if (this.logLevel < mcp_abap_adt_interfaces_1.LogLevel.WARN)
            return;
        if (this.pinoLogger) {
            const iconMessage = `⚠️ ${message}`;
            if (meta) {
                this.pinoLogger.warn(meta, iconMessage);
            }
            else {
                this.pinoLogger.warn(iconMessage);
            }
        }
        else {
            this.fallbackLogger.warn(message, meta);
        }
    }
    error(message, meta) {
        if (this.logLevel < mcp_abap_adt_interfaces_1.LogLevel.ERROR)
            return;
        if (this.pinoLogger) {
            const iconMessage = `💥 ${message}`;
            if (meta) {
                this.pinoLogger.error(meta, iconMessage);
            }
            else {
                this.pinoLogger.error(iconMessage);
            }
        }
        else {
            this.fallbackLogger.error(message, meta);
        }
    }
}
exports.PinoLogger = PinoLogger;
