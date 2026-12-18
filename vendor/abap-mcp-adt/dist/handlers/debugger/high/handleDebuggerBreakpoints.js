"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOOL_DEFINITION_DELETE_BREAKPOINTS = exports.TOOL_DEFINITION_SET_BREAKPOINTS = void 0;
exports.handleDebuggerSetBreakpoints = handleDebuggerSetBreakpoints;
exports.handleDebuggerDeleteBreakpoints = handleDebuggerDeleteBreakpoints;
const resolveAdtUri_1 = require("../../../lib/resolveAdtUri");
const utils_1 = require("../../../lib/utils");
const common_1 = require("../common");
const BREAKPOINTS_URL = '/sap/bc/adt/debugger/breakpoints';
// ─────────────────────────────────────────────────────────────────────────────
// DebuggerSetBreakpoints
// ─────────────────────────────────────────────────────────────────────────────
exports.TOOL_DEFINITION_SET_BREAKPOINTS = {
    name: 'DebuggerSetBreakpoints',
    available_in: ['onprem'],
    description: '[debug] Set external (line) breakpoints in an ABAP object for a user. Traps fire when that user runs the code (any session), after which DebuggerListen returns the debuggee. Returns the server-side breakpoint ids (needed by DebuggerDeleteBreakpoints).',
    inputSchema: {
        type: 'object',
        properties: {
            object_name: {
                type: 'string',
                description: 'ABAP object name (e.g. ZFI_REPORT, ZCL_MY_CLASS)',
            },
            object_type: {
                type: 'string',
                description: "Object type for URI resolution (e.g. 'PROG', 'CLAS')",
            },
            object_uri: {
                type: 'string',
                description: 'Explicit ADT source URI (e.g. /sap/bc/adt/programs/programs/zfoo/source/main). Overrides object_name/object_type.',
            },
            parent_name: {
                type: 'string',
                description: 'Parent name for FUGR/FF or FUGR/I objects.',
            },
            lines: {
                type: 'array',
                items: { type: 'number' },
                description: 'Source line numbers to break at (1-based)',
            },
            condition: {
                type: 'string',
                description: 'Optional breakpoint condition (ABAP expression)',
            },
            system_debugging: {
                type: 'boolean',
                description: 'Also break in system programs (default false)',
            },
            user: { type: 'string', description: 'SAP user (default SAP_USERNAME)' },
            debugging_mode: {
                type: 'string',
                enum: ['user', 'terminal'],
                description: "Debugging mode (default 'user')",
            },
            terminal_id: { type: 'string', description: 'Terminal id override' },
            ide_id: { type: 'string', description: 'IDE id override' },
        },
        required: ['lines'],
    },
};
async function handleDebuggerSetBreakpoints(context, args) {
    const { connection, logger } = context;
    try {
        const lines = Array.isArray(args?.lines) ? args.lines : [];
        if (lines.length === 0) {
            throw new utils_1.McpError(utils_1.ErrorCode.InvalidParams, 'lines[] is required');
        }
        if (!args?.object_name && !args?.object_uri) {
            throw new utils_1.McpError(utils_1.ErrorCode.InvalidParams, 'object_name (or object_uri) is required');
        }
        const id = (0, common_1.resolveDebugIdentity)(args);
        let sourceUri = args.object_uri;
        if (!sourceUri) {
            const objectUri = (0, resolveAdtUri_1.resolveAdtUri)({
                name: args.object_name,
                type: args.object_type,
                parentName: args.parent_name,
            });
            sourceUri = `${objectUri}/source/main`;
        }
        const clientId = `mzc-sap-${Date.now().toString(36)}`;
        const conditionAttr = args?.condition
            ? ` condition="${String(args.condition).replace(/"/g, '&quot;')}"`
            : '';
        const bpElements = lines
            .map((line, i) => `<breakpoint xmlns:adtcore="http://www.sap.com/adt/core" kind="line" clientId="${clientId}-${i}" skipCount="0" adtcore:uri="${sourceUri}#start=${line}"${conditionAttr}/>`)
            .join('');
        const body = `<?xml version="1.0" encoding="UTF-8"?>` +
            `<dbg:breakpoints scope="external" debuggingMode="${id.debuggingMode}" requestUser="${id.requestUser}" terminalId="${id.terminalId}" ideId="${id.ideId}" systemDebugging="${args?.system_debugging ? 'true' : 'false'}" deactivated="false" xmlns:dbg="http://www.sap.com/adt/debugger">` +
            `<syncScope mode="full"/>` +
            bpElements +
            `</dbg:breakpoints>`;
        const response = await (0, utils_1.makeAdtRequestWithTimeout)(connection, BREAKPOINTS_URL, 'POST', 'default', body, undefined, { Accept: 'application/xml', 'Content-Type': 'application/xml' });
        const respXml = String(response.data ?? '');
        // Parse via the namespace-stripping XML parser so response attribute
        // prefixes (dbg:/adtcore:) never break extraction.
        const parsed = (0, common_1.parseDebugXml)(respXml);
        const bpNode = parsed?.breakpoints?.breakpoint ?? parsed?.breakpoint;
        const bpArray = Array.isArray(bpNode) ? bpNode : bpNode ? [bpNode] : [];
        const breakpoints = bpArray.map((b) => {
            const err = b?.errorMessage?.['#text'] ??
                (typeof b?.errorMessage === 'string' ? b.errorMessage : undefined);
            return {
                id: b?.['@id'] ?? b?.['@clientId'] ?? '',
                uri: b?.['@uri'] ?? '',
                kind: b?.['@kind'] ?? '',
                ...(err ? { error: err } : {}),
            };
        });
        return (0, common_1.debugJson)({
            source_uri: sourceUri,
            requested_lines: lines,
            breakpoints,
            identity: id,
            // Surface the raw payload only when parsing yielded nothing, so an
            // unexpected response shape is diagnosable without leaking noise.
            ...(breakpoints.length === 0
                ? { raw_response: respXml.slice(0, 600) }
                : {}),
            hint: 'Now call DebuggerListen, then have the user run the program.',
        });
    }
    catch (error) {
        logger?.error('handleDebuggerSetBreakpoints failed:', error);
        return (0, common_1.debugError)(error);
    }
}
// ─────────────────────────────────────────────────────────────────────────────
// DebuggerDeleteBreakpoints
// ─────────────────────────────────────────────────────────────────────────────
exports.TOOL_DEFINITION_DELETE_BREAKPOINTS = {
    name: 'DebuggerDeleteBreakpoints',
    available_in: ['onprem'],
    description: '[debug] Delete external breakpoints by id (ids come from DebuggerSetBreakpoints). Always clean up breakpoints when the debug session is finished.',
    inputSchema: {
        type: 'object',
        properties: {
            breakpoint_ids: {
                type: 'array',
                items: { type: 'string' },
                description: 'Breakpoint ids to delete',
            },
            user: { type: 'string', description: 'SAP user (default SAP_USERNAME)' },
            debugging_mode: {
                type: 'string',
                enum: ['user', 'terminal'],
                description: "Debugging mode (default 'user')",
            },
            terminal_id: { type: 'string', description: 'Terminal id override' },
            ide_id: { type: 'string', description: 'IDE id override' },
        },
        required: ['breakpoint_ids'],
    },
};
async function handleDebuggerDeleteBreakpoints(context, args) {
    const { connection, logger } = context;
    try {
        const ids = Array.isArray(args?.breakpoint_ids)
            ? args.breakpoint_ids
            : [];
        if (ids.length === 0) {
            throw new utils_1.McpError(utils_1.ErrorCode.InvalidParams, 'breakpoint_ids[] is required');
        }
        const id = (0, common_1.resolveDebugIdentity)(args);
        const deleted = [];
        const failed = [];
        for (const bpId of ids) {
            try {
                await (0, utils_1.makeAdtRequestWithTimeout)(connection, `${BREAKPOINTS_URL}/${encodeURIComponent(bpId)}`, 'DELETE', 'default', undefined, {
                    scope: 'external',
                    debuggingMode: id.debuggingMode,
                    requestUser: id.requestUser,
                    terminalId: id.terminalId,
                    ideId: id.ideId,
                }, { Accept: 'application/xml' });
                deleted.push(bpId);
            }
            catch (e) {
                failed.push({ id: bpId, error: String(e) });
            }
        }
        return (0, common_1.debugJson)({ deleted, failed });
    }
    catch (error) {
        logger?.error('handleDebuggerDeleteBreakpoints failed:', error);
        return (0, common_1.debugError)(error);
    }
}
//# sourceMappingURL=handleDebuggerBreakpoints.js.map