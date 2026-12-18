"use strict";
/**
 * @mzc-sap/mcp-abap-adt-logger
 * Logger interface and implementations for MCP ABAP ADT packages
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PinoLogger = exports.DefaultLogger = exports.pinoLogger = exports.defaultLogger = exports.LogLevel = exports.getLogLevel = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
Object.defineProperty(exports, "LogLevel", { enumerable: true, get: function () { return mcp_abap_adt_interfaces_1.LogLevel; } });
const default_logger_1 = require("./default-logger");
Object.defineProperty(exports, "DefaultLogger", { enumerable: true, get: function () { return default_logger_1.DefaultLogger; } });
const pino_logger_1 = require("./pino-logger");
Object.defineProperty(exports, "PinoLogger", { enumerable: true, get: function () { return pino_logger_1.PinoLogger; } });
var types_1 = require("./types");
Object.defineProperty(exports, "getLogLevel", { enumerable: true, get: function () { return types_1.getLogLevel; } });
// Default logger instance (singleton)
exports.defaultLogger = new default_logger_1.DefaultLogger();
// Pino logger instance (falls back to DefaultLogger if pino is not installed)
// Async logger for server use
exports.pinoLogger = new pino_logger_1.PinoLogger();
