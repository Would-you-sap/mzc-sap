"use strict";
/**
 * SAML2 Bearer Provider
 *
 * Exchanges SAMLResponse for OAuth2 access token.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Saml2BearerProvider = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
const saml2TokenExchange_1 = require("../auth/saml2TokenExchange");
const BaseTokenProvider_1 = require("./BaseTokenProvider");
const saml2Utils_1 = require("./saml2Utils");
class Saml2BearerProvider extends BaseTokenProvider_1.BaseTokenProvider {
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
        return mcp_abap_adt_interfaces_1.AUTH_TYPE_SAML2_BEARER;
    }
    async performLogin() {
        const samlResponse = await (0, saml2Utils_1.getSamlAssertion)(this.config);
        const tokenUrl = (0, saml2Utils_1.resolveTokenUrl)(this.config);
        const tokens = await (0, saml2TokenExchange_1.exchangeSamlAssertion)(samlResponse, tokenUrl, this.config.clientId, this.config.clientSecret, this.logger);
        return {
            authorizationToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_SAML2_BEARER,
            expiresIn: tokens.expiresIn,
            tokenType: 'jwt',
        };
    }
    async performRefresh() {
        if (!this.refreshToken) {
            return this.performLogin();
        }
        return this.performLogin();
    }
}
exports.Saml2BearerProvider = Saml2BearerProvider;
