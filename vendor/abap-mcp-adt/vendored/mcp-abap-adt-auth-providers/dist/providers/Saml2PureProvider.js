"use strict";
/**
 * SAML2 Pure Provider
 *
 * Returns SAMLResponse as authorizationToken (non-JWT).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Saml2PureProvider = void 0;
const mcp_abap_adt_interfaces_1 = require("@mzc-sap/mcp-abap-adt-interfaces");
const saml2Auth_1 = require("../auth/saml2Auth");
const BaseTokenProvider_1 = require("./BaseTokenProvider");
const saml2Utils_1 = require("./saml2Utils");
class Saml2PureProvider extends BaseTokenProvider_1.BaseTokenProvider {
    config;
    constructor(config) {
        super();
        this.config = config;
        this.logger = config.logger;
        this.tokenType = 'saml';
    }
    getAuthType() {
        return mcp_abap_adt_interfaces_1.AUTH_TYPE_USER_TOKEN;
    }
    async performLogin() {
        const samlResponse = await (0, saml2Utils_1.getSamlAssertion)(this.config);
        const expiresAt = (0, saml2Auth_1.parseSamlNotOnOrAfter)(samlResponse);
        const sessionCookies = await this.config.cookieProvider(samlResponse);
        return {
            authorizationToken: sessionCookies,
            authType: mcp_abap_adt_interfaces_1.AUTH_TYPE_USER_TOKEN,
            tokenType: 'saml',
            expiresAt,
        };
    }
    async performRefresh() {
        return this.performLogin();
    }
}
exports.Saml2PureProvider = Saml2PureProvider;
