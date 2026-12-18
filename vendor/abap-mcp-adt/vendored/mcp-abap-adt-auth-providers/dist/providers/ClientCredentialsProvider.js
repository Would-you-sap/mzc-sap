"use strict";
/**
 * Client Credentials Token Provider
 *
 * Uses client_credentials grant type for service-to-service authentication.
 * No browser required, no refresh token provided.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientCredentialsProvider = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
const clientCredentialsAuth_1 = require("../auth/clientCredentialsAuth");
const BaseTokenProvider_1 = require("./BaseTokenProvider");
/**
 * Client Credentials token provider
 *
 * Uses client_credentials grant type - no browser, no refresh token.
 * Tokens are cached and automatically refreshed when expired.
 */
class ClientCredentialsProvider extends BaseTokenProvider_1.BaseTokenProvider {
    config;
    constructor(config) {
        super();
        this.config = config;
        const missingFields = [];
        if (!config.uaaUrl) {
            missingFields.push('uaaUrl');
        }
        if (!config.clientId) {
            missingFields.push('clientId');
        }
        if (!config.clientSecret) {
            missingFields.push('clientSecret');
        }
        if (missingFields.length > 0) {
            const error = new Error(`Missing required fields: ${missingFields.join(', ')}`);
            error.code = 'VALIDATION_ERROR';
            error.missingFields = missingFields;
            throw error;
        }
    }
    async getTokens() {
        return super.getTokens();
    }
    getAuthType() {
        return mcp_abap_adt_interfaces_1.AUTH_TYPE_CLIENT_CREDENTIALS;
    }
    async performLogin() {
        const result = await (0, clientCredentialsAuth_1.getTokenWithClientCredentials)(this.config.uaaUrl, this.config.clientId, this.config.clientSecret);
        return {
            authorizationToken: result.accessToken,
            refreshToken: undefined, // client_credentials doesn't provide refresh token
            authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_CLIENT_CREDENTIALS,
            expiresIn: result.expiresIn,
        };
    }
    async performRefresh() {
        // For client_credentials, refresh is same as login (no refresh token)
        return await this.performLogin();
    }
}
exports.ClientCredentialsProvider = ClientCredentialsProvider;
