"use strict";
/**
 * Types and utilities for logger
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLogLevel = getLogLevel;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
/**
 * Get log level from environment variable
 * AUTH_LOG_LEVEL can be: error, warn, info, debug
 * DEBUG_AUTH_LOG=true is also supported for backward compatibility (sets level to debug)
 */
function getLogLevel() {
    const level = process.env.AUTH_LOG_LEVEL?.toLowerCase();
    if (level === 'error')
        return mcp_abap_adt_interfaces_1.LogLevel.ERROR;
    if (level === 'warn')
        return mcp_abap_adt_interfaces_1.LogLevel.WARN;
    if (level === 'info')
        return mcp_abap_adt_interfaces_1.LogLevel.INFO;
    if (level === 'debug')
        return mcp_abap_adt_interfaces_1.LogLevel.DEBUG;
    // Backward compatibility
    if (process.env.DEBUG_AUTH_LOG === 'true')
        return mcp_abap_adt_interfaces_1.LogLevel.DEBUG;
    // Default: info level
    return mcp_abap_adt_interfaces_1.LogLevel.INFO;
}
