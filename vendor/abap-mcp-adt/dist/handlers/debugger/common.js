"use strict";
/**
 * Shared helpers for the ADT debugger tool family.
 *
 * The ADT debugger protocol (Eclipse ADT / abap-adt-api semantics):
 * - A LISTENER is registered per (debuggingMode, requestUser, terminalId, ideId).
 *   POST /sap/bc/adt/debugger/listeners long-polls until a debuggee traps on an
 *   external breakpoint (or the request times out).
 * - BREAKPOINTS are external breakpoints scoped to the same identity tuple.
 * - Once a debuggee is trapped, /sap/bc/adt/debugger?method=attach|getVariables|
 *   step... drives the stateful debug session on the SAME MCP connection.
 *
 * terminalId / ideId are correlation keys. We derive stable per-machine values
 * so breakpoints set in one call are visible to the listener in the next call.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultTerminalId = defaultTerminalId;
exports.defaultIdeId = defaultIdeId;
exports.resolveDebugIdentity = resolveDebugIdentity;
exports.parseDebugXml = parseDebugXml;
exports.debugJson = debugJson;
exports.debugError = debugError;
const crypto_1 = require("crypto");
const fast_xml_parser_1 = require("fast-xml-parser");
const os_1 = require("os");
function md5hex(s) {
    return (0, crypto_1.createHash)('md5').update(s).digest('hex').toUpperCase();
}
/** Stable per-machine terminal id (32 hex chars, ADT-compatible). */
function defaultTerminalId() {
    return md5hex(`mzc-sap-terminal-${(0, os_1.hostname)()}`);
}
/** Stable ide id. */
function defaultIdeId() {
    return md5hex('mzc-sap-abap-mcp-adt');
}
/**
 * Resolve the debug identity tuple from tool args + environment.
 * `user` falls back to SAP_USERNAME (the MCP connection user) — external
 * breakpoints and listeners are keyed by the user whose sessions to debug.
 */
function resolveDebugIdentity(args) {
    const requestUser = String(args?.user || process.env.SAP_USERNAME || '').toUpperCase();
    if (!requestUser) {
        throw new Error('Debug user could not be resolved — pass `user` or set SAP_USERNAME.');
    }
    return {
        debuggingMode: args?.debugging_mode || 'user',
        requestUser,
        terminalId: args?.terminal_id || defaultTerminalId(),
        ideId: args?.ide_id || defaultIdeId(),
    };
}
const parser = new fast_xml_parser_1.XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@',
    removeNSPrefix: true,
});
/** Generic XML→JSON for debugger responses (namespace prefixes stripped). */
function parseDebugXml(xml) {
    if (!xml || typeof xml !== 'string' || !xml.trim().startsWith('<')) {
        return xml ?? null;
    }
    try {
        return parser.parse(xml);
    }
    catch {
        return { raw: xml.slice(0, 2000) };
    }
}
/** Standard success envelope used across this handler family. */
function debugJson(json) {
    return { isError: false, content: [{ type: 'json', json }] };
}
/** Standard error envelope. */
function debugError(error) {
    return {
        isError: true,
        content: [{ type: 'text', text: `ADT error: ${String(error)}` }],
    };
}
//# sourceMappingURL=common.js.map