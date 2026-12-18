"use strict";
/**
 * OIDC browser authorization code flow (capture code)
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
exports.startOidcBrowserAuth = startOidcBrowserAuth;
const http = __importStar(require("node:http"));
const net = __importStar(require("node:net"));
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
async function openBrowserUrl(authorizationUrl, browser, logger) {
    const browserApp = BROWSER_MAP[browser];
    if (browserApp === null) {
        logger?.info('[OIDC] Browser suppressed, open URL manually', {
            authorizationUrl,
        });
        return;
    }
    if (browser === 'auto') {
        try {
            const openModule = await Promise.resolve().then(() => __importStar(require('open')));
            const open = openModule.default;
            await open(authorizationUrl);
            logger?.info('[OIDC] Browser opened');
            return;
        }
        catch (error) {
            logger?.warn('[OIDC] Failed to open browser automatically', {
                error: error instanceof Error ? error.message : String(error),
            });
            logger?.info('[OIDC] Open URL manually', { authorizationUrl });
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
        logger?.warn('[OIDC] Failed to open browser', {
            error: error instanceof Error ? error.message : String(error),
        });
        logger?.info('[OIDC] Open URL manually', { authorizationUrl });
    }
}
async function startOidcBrowserAuth(authorizationUrl, browser, logger, port = 3001) {
    const portAvailable = await isPortAvailable(port);
    if (!portAvailable) {
        throw new Error(`Port ${port} is already in use. Please specify a different port or free the port.`);
    }
    return new Promise((resolve, reject) => {
        const app = (0, express_1.default)();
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
        app.get('/callback', (req, res) => {
            const code = req.query.code;
            const state = req.query.state;
            if (!code || typeof code !== 'string') {
                res.status(400).send('Missing authorization code');
                cleanup();
                reject(new Error('Missing authorization code'));
                return;
            }
            res
                .status(200)
                .send('Authentication complete. You can close this window.');
            cleanup();
            resolve({ code, state: typeof state === 'string' ? state : undefined });
        });
        server.listen(PORT, async () => {
            logger?.info('[OIDC] Callback server listening', { port: PORT });
            await openBrowserUrl(authorizationUrl, browser, logger);
        });
    });
}
