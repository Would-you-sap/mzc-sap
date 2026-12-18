"use strict";
/**
 * Token Provider Error Types
 *
 * Defines specific error types that token providers can throw
 * to enable better error handling and debugging.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserAuthError = exports.ServiceKeyError = exports.SessionDataError = exports.RefreshError = exports.ValidationError = exports.TokenProviderError = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
/**
 * Base class for all token provider errors
 */
class TokenProviderError extends Error {
    code;
    constructor(message, code) {
        super(message);
        this.code = code;
        this.name = 'TokenProviderError';
        Object.setPrototypeOf(this, TokenProviderError.prototype);
    }
}
exports.TokenProviderError = TokenProviderError;
/**
 * Thrown when authentication configuration is invalid or incomplete
 */
class ValidationError extends TokenProviderError {
    missingFields;
    constructor(message, missingFields) {
        super(message, mcp_abap_adt_interfaces_1.TOKEN_PROVIDER_ERROR_CODES.VALIDATION_ERROR);
        this.missingFields = missingFields;
        this.name = 'ValidationError';
        Object.setPrototypeOf(this, ValidationError.prototype);
    }
}
exports.ValidationError = ValidationError;
/**
 * Thrown when token refresh operation fails
 */
class RefreshError extends TokenProviderError {
    cause;
    constructor(message, cause) {
        super(message, mcp_abap_adt_interfaces_1.TOKEN_PROVIDER_ERROR_CODES.REFRESH_ERROR);
        this.cause = cause;
        this.name = 'RefreshError';
        Object.setPrototypeOf(this, RefreshError.prototype);
    }
}
exports.RefreshError = RefreshError;
/**
 * Thrown when session data is invalid or incomplete
 */
class SessionDataError extends TokenProviderError {
    missingFields;
    constructor(message, missingFields) {
        super(message, mcp_abap_adt_interfaces_1.TOKEN_PROVIDER_ERROR_CODES.SESSION_DATA_ERROR);
        this.missingFields = missingFields;
        this.name = 'SessionDataError';
        Object.setPrototypeOf(this, SessionDataError.prototype);
    }
}
exports.SessionDataError = SessionDataError;
/**
 * Thrown when service key data is invalid or incomplete
 */
class ServiceKeyError extends TokenProviderError {
    missingFields;
    constructor(message, missingFields) {
        super(message, mcp_abap_adt_interfaces_1.TOKEN_PROVIDER_ERROR_CODES.SERVICE_KEY_ERROR);
        this.missingFields = missingFields;
        this.name = 'ServiceKeyError';
        Object.setPrototypeOf(this, ServiceKeyError.prototype);
    }
}
exports.ServiceKeyError = ServiceKeyError;
/**
 * Thrown when browser authentication fails or is cancelled
 */
class BrowserAuthError extends TokenProviderError {
    cause;
    constructor(message, cause) {
        super(message, mcp_abap_adt_interfaces_1.TOKEN_PROVIDER_ERROR_CODES.BROWSER_AUTH_ERROR);
        this.cause = cause;
        this.name = 'BrowserAuthError';
        Object.setPrototypeOf(this, BrowserAuthError.prototype);
    }
}
exports.BrowserAuthError = BrowserAuthError;
