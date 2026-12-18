"use strict";
/**
 * Test logger with environment variable control
 * Uses DefaultLogger from @mzc-sap/mcp-abap-adt-logger for proper formatting
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTestLogger = createTestLogger;
const mcp_abap_adt_logger_1 = require("@mzc-sap/mcp-abap-adt-logger");
function createTestLogger(prefix = 'TEST') {
    // Check if logging is enabled
    const isEnabled = () => {
        return (process.env.DEBUG_PROVIDER === 'true' ||
            process.env.DEBUG_AUTH_PROVIDERS === 'true' ||
            process.env.DEBUG_BROWSER_AUTH === 'true' ||
            process.env.DEBUG === 'true' ||
            process.env.DEBUG?.includes('provider') === true ||
            process.env.DEBUG?.includes('auth-providers') === true);
    };
    // Create DefaultLogger with appropriate log level
    // getLogLevel respects AUTH_LOG_LEVEL env var and defaults to INFO
    const baseLogger = new mcp_abap_adt_logger_1.DefaultLogger((0, mcp_abap_adt_logger_1.getLogLevel)());
    // Return wrapper that checks if logging is enabled
    return {
        debug: (message, meta) => {
            if (isEnabled()) {
                baseLogger.debug(`[${prefix}] ${message}`, meta);
            }
        },
        info: (message, meta) => {
            if (isEnabled()) {
                baseLogger.info(`[${prefix}] ${message}`, meta);
            }
        },
        warn: (message, meta) => {
            if (isEnabled()) {
                baseLogger.warn(`[${prefix}] ${message}`, meta);
            }
        },
        error: (message, meta) => {
            if (isEnabled()) {
                baseLogger.error(`[${prefix}] ${message}`, meta);
            }
        },
    };
}
