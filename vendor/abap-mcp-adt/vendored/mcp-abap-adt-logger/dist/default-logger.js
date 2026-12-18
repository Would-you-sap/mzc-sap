"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DefaultLogger = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
const types_1 = require("./types");
class DefaultLogger {
    logLevel;
    constructor(logLevel) {
        this.logLevel = logLevel ?? (0, types_1.getLogLevel)();
    }
    info(message, meta) {
        if (this.logLevel >= mcp_abap_adt_interfaces_1.LogLevel.INFO) {
            const icon = 'ℹ️';
            if (meta) {
                process.stdout.write(`[INFO] ${icon} ${message}\n`);
                process.stdout.write(`${JSON.stringify(meta)}\n`);
            }
            else {
                process.stdout.write(`[INFO] ${icon} ${message}\n`);
            }
        }
    }
    debug(message, meta) {
        if (this.logLevel >= mcp_abap_adt_interfaces_1.LogLevel.DEBUG) {
            const icon = '🐛';
            if (meta) {
                process.stdout.write(`[DEBUG] ${icon} ${message}\n`);
                process.stdout.write(`${JSON.stringify(meta)}\n`);
            }
            else {
                process.stdout.write(`[DEBUG] ${icon} ${message}\n`);
            }
        }
    }
    error(message, meta) {
        if (this.logLevel >= mcp_abap_adt_interfaces_1.LogLevel.ERROR) {
            const icon = '💥';
            if (meta) {
                process.stderr.write(`[ERROR] ${icon} ${message}\n`);
                process.stderr.write(`${JSON.stringify(meta)}\n`);
            }
            else {
                process.stderr.write(`[ERROR] ${icon} ${message}\n`);
            }
        }
    }
    warn(message, meta) {
        if (this.logLevel >= mcp_abap_adt_interfaces_1.LogLevel.WARN) {
            const icon = '⚠️';
            if (meta) {
                process.stderr.write(`[WARN] ${icon} ${message}\n`);
                process.stderr.write(`${JSON.stringify(meta)}\n`);
            }
            else {
                process.stderr.write(`[WARN] ${icon} ${message}\n`);
            }
        }
    }
}
exports.DefaultLogger = DefaultLogger;
