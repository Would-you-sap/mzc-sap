/**
 * Types and utilities for logger
 */
import { LogLevel } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Logger interface - re-exported from @mzc-sap/mcp-abap-adt-interfaces for backward compatibility
 * @deprecated Use ILogger from @mzc-sap/mcp-abap-adt-interfaces for new code
 */
export type Logger = import('@mzc-sap/mcp-abap-adt-interfaces').ILogger;
/**
 * Get log level from environment variable
 * AUTH_LOG_LEVEL can be: error, warn, info, debug
 * DEBUG_AUTH_LOG=true is also supported for backward compatibility (sets level to debug)
 */
export declare function getLogLevel(): LogLevel;
