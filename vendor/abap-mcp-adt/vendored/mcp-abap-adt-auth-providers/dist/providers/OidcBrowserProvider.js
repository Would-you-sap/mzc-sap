"use strict";
/**
 * OIDC Authorization Code Provider (with PKCE)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.OidcBrowserProvider = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
const oidcBrowserAuth_1 = require("../auth/oidcBrowserAuth");
const oidcDiscovery_1 = require("../auth/oidcDiscovery");
const oidcPkce_1 = require("../auth/oidcPkce");
const oidcToken_1 = require("../auth/oidcToken");
const BaseTokenProvider_1 = require("./BaseTokenProvider");
class OidcBrowserProvider extends BaseTokenProvider_1.BaseTokenProvider {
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
        return mcp_abap_adt_interfaces_1.AUTH_TYPE_AUTHORIZATION_CODE_PKCE;
    }
    async performLogin() {
        const needsAuthorizationEndpoint = !this.config.authorizationCode && !this.config.authorizationCodeProvider;
        const requiresDiscovery = (needsAuthorizationEndpoint && !this.config.authorizationEndpoint) ||
            !this.config.tokenEndpoint;
        let discovery = null;
        if (requiresDiscovery) {
            if (!this.config.issuerUrl) {
                throw new Error('OIDC issuerUrl is required when discovery is used');
            }
            discovery = await (0, oidcDiscovery_1.discoverOidc)(this.config.issuerUrl, this.logger);
        }
        const authorizationEndpoint = needsAuthorizationEndpoint
            ? this.config.authorizationEndpoint || discovery?.authorization_endpoint
            : undefined;
        const tokenEndpoint = this.config.tokenEndpoint || discovery?.token_endpoint;
        if (needsAuthorizationEndpoint && !authorizationEndpoint) {
            throw new Error('OIDC authorization endpoint is required (authorizationEndpoint or discovery)');
        }
        if (!tokenEndpoint) {
            throw new Error('OIDC token endpoint is required (tokenEndpoint or discovery)');
        }
        const redirectPort = this.config.redirectPort || 3001;
        const redirectUri = this.config.redirectUri || `http://localhost:${redirectPort}/callback`;
        if (needsAuthorizationEndpoint && this.config.redirectUri) {
            if (!redirectUri.startsWith('http://localhost:')) {
                throw new Error('OIDC redirectUri must be localhost for browser callback flow');
            }
        }
        const scope = (this.config.scopes && this.config.scopes.length > 0
            ? this.config.scopes
            : ['openid', 'profile', 'email']).join(' ');
        const verifier = (0, oidcPkce_1.generatePkceVerifier)();
        const challenge = (0, oidcPkce_1.generatePkceChallenge)(verifier);
        const params = new URLSearchParams();
        params.append('response_type', 'code');
        params.append('client_id', this.config.clientId);
        params.append('redirect_uri', redirectUri);
        params.append('scope', scope);
        params.append('code_challenge', challenge);
        params.append('code_challenge_method', 'S256');
        const authorizationUrl = needsAuthorizationEndpoint
            ? `${authorizationEndpoint}?${params.toString()}`
            : undefined;
        const code = await this.resolveAuthorizationCode(authorizationUrl, redirectPort);
        const tokens = await (0, oidcToken_1.exchangeAuthorizationCode)(tokenEndpoint, this.config.clientId, this.config.clientSecret, code, redirectUri, verifier, this.logger);
        return {
            authorizationToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_AUTHORIZATION_CODE_PKCE,
            expiresIn: tokens.expiresIn,
            tokenType: 'jwt',
        };
    }
    async performRefresh() {
        if (!this.refreshToken) {
            return this.performLogin();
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
            authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_AUTHORIZATION_CODE_PKCE,
            expiresIn: tokens.expiresIn,
            tokenType: 'jwt',
        };
    }
    async resolveAuthorizationCode(authorizationUrl, redirectPort) {
        if (this.config.authorizationCode) {
            return this.config.authorizationCode;
        }
        if (this.config.authorizationCodeProvider) {
            const code = await this.config.authorizationCodeProvider();
            if (!code) {
                throw new Error('Authorization code provider returned empty value');
            }
            return code;
        }
        if (!authorizationUrl) {
            throw new Error('OIDC authorization URL is required when using browser flow');
        }
        const browser = this.config.browser || 'auto';
        const { code } = await (0, oidcBrowserAuth_1.startOidcBrowserAuth)(authorizationUrl, browser, this.logger, redirectPort);
        return code;
    }
}
exports.OidcBrowserProvider = OidcBrowserProvider;
