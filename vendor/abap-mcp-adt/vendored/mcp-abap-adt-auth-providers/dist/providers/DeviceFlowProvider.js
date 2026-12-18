"use strict";
/**
 * Device Flow Token Provider
 *
 * Uses OAuth2 Device Flow for devices without browser or input capabilities.
 * User authorizes on another device by entering a code.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceFlowProvider = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
const deviceFlowAuth_1 = require("../auth/deviceFlowAuth");
const tokenRefresher_1 = require("../auth/tokenRefresher");
const BaseTokenProvider_1 = require("./BaseTokenProvider");
/**
 * Device Flow token provider
 *
 * Uses OAuth2 Device Flow - user authorizes on another device.
 * Supports refresh token if provided by server.
 */
class DeviceFlowProvider extends BaseTokenProvider_1.BaseTokenProvider {
    config;
    constructor(config) {
        super();
        this.config = config;
        if (config.accessToken) {
            this.authorizationToken = config.accessToken;
            this.expiresAt = this.parseExpirationFromJWT(config.accessToken);
        }
        if (config.refreshToken) {
            this.refreshToken = config.refreshToken;
        }
    }
    getAuthType() {
        // Device Flow is not a standard grant type in OAuth2 spec
        // We'll use a custom type or map it to authorization_code
        // For now, using authorization_code as it's similar
        return mcp_abap_adt_interfaces_1.AUTH_TYPE_AUTHORIZATION_CODE;
    }
    async performLogin() {
        // Initiate device flow
        const deviceFlow = await (0, deviceFlowAuth_1.initiateDeviceFlow)(this.config.uaaUrl, this.config.clientId, this.config.scope, undefined);
        // Display user code and verification URI
        console.log('\n🔐 Device Flow Authorization');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`📱 Go to: ${deviceFlow.verificationUri}`);
        if (deviceFlow.verificationUriComplete) {
            console.log(`   Or use complete URL: ${deviceFlow.verificationUriComplete}`);
        }
        console.log(`🔑 Enter code: ${deviceFlow.userCode}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('⏳ Waiting for authorization...\n');
        // Poll for tokens
        const result = await (0, deviceFlowAuth_1.pollForDeviceTokens)(this.config.uaaUrl, this.config.clientId, this.config.clientSecret, deviceFlow.deviceCode, deviceFlow.interval, undefined);
        const expiresIn = this.calculateExpiresIn(result.accessToken);
        return {
            authorizationToken: result.accessToken,
            refreshToken: result.refreshToken,
            authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_AUTHORIZATION_CODE, // Device flow maps to authorization_code
            expiresIn,
        };
    }
    async performRefresh() {
        if (!this.refreshToken) {
            // No refresh token - re-authenticate with device flow
            return await this.performLogin();
        }
        try {
            const result = await (0, tokenRefresher_1.refreshJwtToken)(this.refreshToken, this.config.uaaUrl, this.config.clientId, this.config.clientSecret || '');
            const expiresIn = this.calculateExpiresIn(result.accessToken);
            return {
                authorizationToken: result.accessToken,
                refreshToken: result.refreshToken || this.refreshToken,
                authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_AUTHORIZATION_CODE,
                expiresIn,
            };
        }
        catch (_error) {
            // Refresh failed - try device flow login
            return await this.performLogin();
        }
    }
}
exports.DeviceFlowProvider = DeviceFlowProvider;
