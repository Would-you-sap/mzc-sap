"use strict";
/**
 * SAML 2.0 auth helpers
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSamlAuthorizationUrl = buildSamlAuthorizationUrl;
exports.startSamlBrowserAuth = startSamlBrowserAuth;
exports.parseSamlNotOnOrAfter = parseSamlNotOnOrAfter;
const node_crypto_1 = require("node:crypto");
const http = __importStar(require("node:http"));
const net = __importStar(require("node:net"));
const node_zlib_1 = require("node:zlib");
const express_1 = __importDefault(require("express"));
const BROWSER_MAP = {
    chrome: 'chrome',
    edge: 'msedge',
    firefox: 'firefox',
    system: undefined,
    auto: undefined,
    headless: null,
    none: null,
};
function isPortAvailable(port) {
    return new Promise((resolve) => {
        const server = net.createServer();
        server.listen(port, () => {
            server.once('close', () => resolve(true));
            server.close();
        });
        server.on('error', () => resolve(false));
    });
}
function base64Encode(input) {
    return Buffer.isBuffer(input)
        ? input.toString('base64')
        : Buffer.from(input, 'utf8').toString('base64');
}
function buildAuthnRequestXml(spEntityId, acsUrl) {
    const issueInstant = new Date().toISOString();
    const id = `_${(0, node_crypto_1.randomUUID)()}`;
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"',
        ' xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"',
        ` ID="${id}"`,
        ' Version="2.0"',
        ` IssueInstant="${issueInstant}"`,
        ` ProtocolBinding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"`,
        ` AssertionConsumerServiceURL="${acsUrl}">`,
        `<saml:Issuer>${spEntityId}</saml:Issuer>`,
        '</samlp:AuthnRequest>',
    ].join('');
}
function buildSamlAuthorizationUrl(config) {
    if (config.authorizationUrl) {
        return config.authorizationUrl;
    }
    const xml = buildAuthnRequestXml(config.spEntityId, config.acsUrl);
    const deflated = (0, node_zlib_1.deflateRawSync)(Buffer.from(xml, 'utf8'));
    const samlRequest = encodeURIComponent(base64Encode(deflated));
    const relayState = config.relayState
        ? `&RelayState=${encodeURIComponent(config.relayState)}`
        : '';
    return `${config.idpSsoUrl}?SAMLRequest=${samlRequest}${relayState}`;
}
async function openBrowserUrl(authorizationUrl, browser, logger) {
    const browserApp = BROWSER_MAP[browser];
    if (browserApp === null) {
        logger?.info('[SAML] Browser suppressed, open URL manually', {
            authorizationUrl,
        });
        return;
    }
    if (browser === 'auto') {
        try {
            const openModule = await Promise.resolve().then(() => __importStar(require('open')));
            const open = openModule.default;
            await open(authorizationUrl);
            logger?.info('[SAML] Browser opened');
            return;
        }
        catch (error) {
            logger?.warn('[SAML] Failed to open browser automatically', {
                error: error instanceof Error ? error.message : String(error),
            });
            logger?.info('[SAML] Open URL manually', { authorizationUrl });
            return;
        }
    }
    try {
        const openModule = await Promise.resolve().then(() => __importStar(require('open')));
        const open = openModule.default;
        if (browserApp) {
            await open(authorizationUrl, { app: { name: browserApp } });
        }
        else {
            await open(authorizationUrl);
        }
    }
    catch (error) {
        logger?.warn('[SAML] Failed to open browser', {
            error: error instanceof Error ? error.message : String(error),
        });
        logger?.info('[SAML] Open URL manually', { authorizationUrl });
    }
}
async function startSamlBrowserAuth(config, browser, logger, port = 3001) {
    const portAvailable = await isPortAvailable(port);
    if (!portAvailable) {
        throw new Error(`Port ${port} is already in use. Please specify a different port or free the port.`);
    }
    const authorizationUrl = buildSamlAuthorizationUrl(config);
    return new Promise((resolve, reject) => {
        const app = (0, express_1.default)();
        app.use(express_1.default.urlencoded({ extended: false, limit: '5mb' }));
        const server = http.createServer(app);
        server.keepAliveTimeout = 0;
        server.headersTimeout = 0;
        const PORT = port;
        let resolved = false;
        const cleanup = () => {
            if (resolved)
                return;
            resolved = true;
            server.close();
        };
        const handleResponse = (samlResponse) => {
            if (!samlResponse) {
                cleanup();
                reject(new Error('Missing SAMLResponse'));
                return;
            }
            cleanup();
            resolve(samlResponse);
        };
        app.post('/callback', (req, res) => {
            const samlResponse = req.body?.SAMLResponse;
            res
                .status(200)
                .send('SAML authentication complete. You can close this window.');
            handleResponse(typeof samlResponse === 'string' ? samlResponse : undefined);
        });
        app.get('/callback', (req, res) => {
            const samlResponse = req.query.SAMLResponse;
            res
                .status(200)
                .send('SAML authentication complete. You can close this window.');
            handleResponse(typeof samlResponse === 'string' ? samlResponse : undefined);
        });
        server.listen(PORT, async () => {
            logger?.info('[SAML] Callback server listening', { port: PORT });
            await openBrowserUrl(authorizationUrl, browser, logger);
        });
    });
}
function parseSamlNotOnOrAfter(samlResponse) {
    try {
        const decoded = Buffer.from(samlResponse, 'base64').toString('utf8');
        const match = decoded.match(/NotOnOrAfter="([^"]+)"/);
        if (!match) {
            return undefined;
        }
        const date = Date.parse(match[1]);
        return Number.isNaN(date) ? undefined : date;
    }
    catch {
        return undefined;
    }
}
