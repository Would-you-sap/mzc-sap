"use strict";
/**
 * Store error codes and typed error classes
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageError = exports.InvalidConfigError = exports.ParseError = exports.FileNotFoundError = exports.StoreError = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
/**
 * Base error class for all store errors
 */
class StoreError extends Error {
    code;
    constructor(message, code) {
        super(message);
        this.name = 'StoreError';
        this.code = code;
        Object.setPrototypeOf(this, StoreError.prototype);
    }
}
exports.StoreError = StoreError;
/**
 * Error thrown when a file is not found
 */
class FileNotFoundError extends StoreError {
    filePath;
    constructor(filePath, message) {
        super(message || `File not found: ${filePath}`, mcp_abap_adt_interfaces_1.STORE_ERROR_CODES.FILE_NOT_FOUND);
        this.name = 'FileNotFoundError';
        this.filePath = filePath;
        Object.setPrototypeOf(this, FileNotFoundError.prototype);
    }
}
exports.FileNotFoundError = FileNotFoundError;
/**
 * Error thrown when a file cannot be parsed (invalid JSON, YAML, etc.)
 */
class ParseError extends StoreError {
    filePath;
    cause;
    constructor(message, filePath, cause) {
        super(message, mcp_abap_adt_interfaces_1.STORE_ERROR_CODES.PARSE_ERROR);
        this.name = 'ParseError';
        this.filePath = filePath;
        this.cause = cause;
        Object.setPrototypeOf(this, ParseError.prototype);
    }
}
exports.ParseError = ParseError;
/**
 * Error thrown when required configuration fields are missing
 */
class InvalidConfigError extends StoreError {
    missingFields;
    constructor(message, missingFields = []) {
        super(message, mcp_abap_adt_interfaces_1.STORE_ERROR_CODES.INVALID_CONFIG);
        this.name = 'InvalidConfigError';
        this.missingFields = missingFields;
        Object.setPrototypeOf(this, InvalidConfigError.prototype);
    }
}
exports.InvalidConfigError = InvalidConfigError;
/**
 * Error thrown when storage operations fail (file write, permission denied, etc.)
 */
class StorageError extends StoreError {
    operation;
    cause;
    constructor(operation, message, cause) {
        super(message, mcp_abap_adt_interfaces_1.STORE_ERROR_CODES.STORAGE_ERROR);
        this.name = 'StorageError';
        this.operation = operation;
        this.cause = cause;
        Object.setPrototypeOf(this, StorageError.prototype);
    }
}
exports.StorageError = StorageError;
