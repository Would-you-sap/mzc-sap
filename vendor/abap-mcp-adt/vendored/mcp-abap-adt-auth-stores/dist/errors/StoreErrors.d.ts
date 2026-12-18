/**
 * Store error codes and typed error classes
 */
import { type StoreErrorCode } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Base error class for all store errors
 */
export declare class StoreError extends Error {
    readonly code: StoreErrorCode;
    constructor(message: string, code: StoreErrorCode);
}
/**
 * Error thrown when a file is not found
 */
export declare class FileNotFoundError extends StoreError {
    readonly filePath: string;
    constructor(filePath: string, message?: string);
}
/**
 * Error thrown when a file cannot be parsed (invalid JSON, YAML, etc.)
 */
export declare class ParseError extends StoreError {
    readonly filePath?: string;
    readonly cause?: Error;
    constructor(message: string, filePath?: string, cause?: Error);
}
/**
 * Error thrown when required configuration fields are missing
 */
export declare class InvalidConfigError extends StoreError {
    readonly missingFields: string[];
    constructor(message: string, missingFields?: string[]);
}
/**
 * Error thrown when storage operations fail (file write, permission denied, etc.)
 */
export declare class StorageError extends StoreError {
    readonly operation: string;
    readonly cause?: Error;
    constructor(operation: string, message: string, cause?: Error);
}
