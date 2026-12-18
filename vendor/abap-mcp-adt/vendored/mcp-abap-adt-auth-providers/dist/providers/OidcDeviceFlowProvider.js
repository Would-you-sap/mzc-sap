"use strict";
/**
 * OIDC Device Flow Provider
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.OidcDeviceFlowProvider = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
const oidcDiscovery_1 = require("../auth/oidcDiscovery");
const oidcToken_1 = require("../auth/oidcToken");
const BaseTokenProvider_1 = require("./BaseTokenProvider");
class OidcDeviceFlowProvider extends BaseTokenProvider_1.BaseTokenProvider {
    config;
    constructor(config) {
        super();
        this.config = config;
        this.logger = config.logger;
        if (config.accessToken) {
            this.authorizationToken = config.accessToken;
            this.expiresAt = this.parseExpirationFromJWT(config.accessToken);
        }
        if (config.refreshToken) {
            this.refreshToken = config.refreshToken;
        }
    }
    getAuthType() {
        return mcp_abap_adt_interfaces_1.AUTH_TYPE_AUTHORIZATION_CODE;
    }
    async performLogin() {
        if (!this.config.deviceAuthorizationEndpoint &&
            !this.config.tokenEndpoint &&
            !this.config.issuerUrl) {
            throw new Error('OIDC issuerUrl is required when discovery is used');
        }
        let discovery = null;
        if (!this.config.deviceAuthorizationEndpoint &&
            !this.config.tokenEndpoint) {
            if (!this.config.issuerUrl) {
                throw new Error('OIDC issuerUrl is required when discovery is used');
            }
            discovery = await (0, oidcDiscovery_1.discoverOidc)(this.config.issuerUrl, this.logger);
        }
        const deviceAuthorizationEndpoint = this.config.deviceAuthorizationEndpoint ||
            discovery?.device_authorization_endpoint;
        const tokenEndpoint = this.config.tokenEndpoint || discovery?.token_endpoint;
        if (!deviceAuthorizationEndpoint) {
            throw new Error('OIDC device authorization endpoint is required (deviceAuthorizationEndpoint or discovery)');
        }
        if (!tokenEndpoint) {
            throw new Error('OIDC token endpoint is required (tokenEndpoint or discovery)');
        }
        const scope = this.config.scopes?.join(' ');
        const deviceFlow = await (0, oidcToken_1.initiateDeviceAuthorization)(deviceAuthorizationEndpoint, this.config.clientId, scope, this.logger);
        // Manual user guidance
        console.log('');
        console.log('OIDC device authorization');
        console.log('Go to:', deviceFlow.verificationUri);
        if (deviceFlow.verificationUriComplete) {
            console.log('Or use:', deviceFlow.verificationUriComplete);
        }
        console.log('Enter code:', deviceFlow.userCode);
        console.log('');
        const tokens = await (0, oidcToken_1.pollDeviceTokens)(tokenEndpoint, this.config.clientId, this.config.clientSecret, deviceFlow.deviceCode, deviceFlow.interval || 5, this.logger);
        return {
            authorizationToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_AUTHORIZATION_CODE,
            expiresIn: tokens.expiresIn,
            tokenType: 'jwt',
        };
    }
    async performRefresh() {
        if (!this.refreshToken) {
            return this.performLogin();
        }
        if (!this.config.tokenEndpoint && !this.config.issuerUrl) {
            throw new Error('OIDC issuerUrl is required when discovery is used');
        }
        let discovery = null;
        if (this.config.tokenEndpoint === undefined) {
            if (!this.config.issuerUrl) {
                throw new Error('OIDC issuerUrl is required when discovery is used');
            }
            discovery = await (0, oidcDiscovery_1.discoverOidc)(this.config.issuerUrl, this.logger);
        }
        const tokenEndpoint = this.config.tokenEndpoint || discovery?.token_endpoint;
        if (!tokenEndpoint) {
            throw new Error('OIDC token endpoint is required (tokenEndpoint or discovery)');
        }
        const tokens = await (0, oidcToken_1.refreshOidcToken)(tokenEndpoint, this.config.clientId, this.config.clientSecret, this.refreshToken, this.logger);
        return {
            authorizationToken: tokens.accessToken,
            refreshToken: tokens.refreshToken || this.refreshToken,
            authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_AUTHORIZATION_CODE,
            expiresIn: tokens.expiresIn,
            tokenType: 'jwt',
        };
    }
}
exports.OidcDeviceFlowProvider = OidcDeviceFlowProvider;
