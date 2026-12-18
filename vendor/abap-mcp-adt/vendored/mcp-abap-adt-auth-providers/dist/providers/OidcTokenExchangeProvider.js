"use strict";
/**
 * OIDC Token Exchange Provider
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.OidcTokenExchangeProvider = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
const oidcDiscovery_1 = require("../auth/oidcDiscovery");
const oidcToken_1 = require("../auth/oidcToken");
const BaseTokenProvider_1 = require("./BaseTokenProvider");
class OidcTokenExchangeProvider extends BaseTokenProvider_1.BaseTokenProvider {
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
        return mcp_abap_adt_interfaces_1.AUTH_TYPE_USER_TOKEN;
    }
    async performLogin() {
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
        const tokens = await (0, oidcToken_1.tokenExchange)(tokenEndpoint, this.config.clientId, this.config.clientSecret, this.config.subjectToken, this.config.subjectTokenType, this.config.scope, this.config.audience, this.config.actorToken, this.config.actorTokenType, this.logger);
        return {
            authorizationToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_USER_TOKEN,
            expiresIn: tokens.expiresIn,
            tokenType: 'jwt',
        };
    }
    async performRefresh() {
        return this.performLogin();
    }
}
exports.OidcTokenExchangeProvider = OidcTokenExchangeProvider;
