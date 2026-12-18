"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOOL_DEFINITION_DELETE_LISTENER = exports.TOOL_DEFINITION_LISTENERS = exports.TOOL_DEFINITION_LISTEN = void 0;
exports.handleDebuggerListen = handleDebuggerListen;
exports.handleDebuggerListeners = handleDebuggerListeners;
exports.handleDebuggerDeleteListener = handleDebuggerDeleteListener;
const utils_1 = require("../../../lib/utils");
const common_1 = require("../common");
const LISTENERS_URL = '/sap/bc/adt/debugger/listeners';
const IDENTITY_PROPS = {
    user: {
        type: 'string',
        description: 'SAP user whose sessions to debug (defaults to the MCP connection user SAP_USERNAME)',
    },
    debugging_mode: {
        type: 'string',
        enum: ['user', 'terminal'],
        description: "Debugging mode (default 'user')",
    },
    terminal_id: {
        type: 'string',
        description: 'Terminal id override (defaults to a stable per-machine id)',
    },
    ide_id: {
        type: 'string',
        description: 'IDE id override (defaults to a stable id)',
    },
};
// ─────────────────────────────────────────────────────────────────────────────
// DebuggerListen — long-poll for a debuggee trapping on an external breakpoint
// ─────────────────────────────────────────────────────────────────────────────
exports.TOOL_DEFINITION_LISTEN = {
    name: 'DebuggerListen',
    available_in: ['onprem'],
    description: '[debug] Register a debug listener and WAIT (long-poll) until a program of the given user traps on an external breakpoint, or until timeout_seconds elapses. Set breakpoints with DebuggerSetBreakpoints FIRST, then call this, then have the user run the program. Returns the trapped debuggee (attach it with DebuggerAttach) or {status:"timeout"}.',
    inputSchema: {
        type: 'object',
        properties: {
            ...IDENTITY_PROPS,
            timeout_seconds: {
                type: 'number',
                description: 'How long to wait for a debuggee before returning (default 240, max 3300)',
            },
        },
        required: [],
    },
};
async function handleDebuggerListen(context, args) {
    const { connection, logger } = context;
    try {
        const id = (0, common_1.resolveDebugIdentity)(args);
        const timeoutSec = Math.min(Number(args?.timeout_seconds) || 240, 3300);
        logger?.info(`DebuggerListen: waiting up to ${timeoutSec}s for user ${id.requestUser}`);
        let response;
        try {
            response = await (0, utils_1.makeAdtRequestWithTimeout)(connection, LISTENERS_URL, 'POST', timeoutSec * 1000, undefined, {
                debuggingMode: id.debuggingMode,
                requestUser: id.requestUser,
                terminalId: id.terminalId,
                ideId: id.ideId,
                checkConflict: 'true',
                isNotifiedOnConflict: 'true',
            }, { Accept: 'application/xml' });
        }
        catch (err) {
            const msg = String(err?.message ?? err);
            if (/timeout|aborted|ECONNABORTED/i.test(msg)) {
                return (0, common_1.debugJson)({
                    status: 'timeout',
                    waited_seconds: timeoutSec,
                    message: 'No debuggee trapped within the wait window. Breakpoints and listener state remain server-side; call DebuggerListen again to keep waiting, or DebuggerDeleteListener to stop.',
                });
            }
            throw err;
        }
        const body = String(response.data ?? '').trim();
        if (!body) {
            return (0, common_1.debugJson)({
                status: 'stopped',
                message: 'Listener returned empty (listener was deleted or replaced by another IDE).',
            });
        }
        const parsed = (0, common_1.parseDebugXml)(body);
        const isConflict = body.includes('conflict');
        return (0, common_1.debugJson)({
            status: isConflict ? 'conflict' : 'debuggee',
            hint: isConflict
                ? 'Another debugger (e.g. Eclipse ADT) already listens for this user. Close it or use DebuggerDeleteListener.'
                : 'A debuggee trapped. Call DebuggerAttach with the debuggee id from `data`.',
            data: parsed,
        });
    }
    catch (error) {
        logger?.error('handleDebuggerListen failed:', error);
        return (0, common_1.debugError)(error);
    }
}
// ─────────────────────────────────────────────────────────────────────────────
// DebuggerListeners — check listener/conflict state without waiting
// ─────────────────────────────────────────────────────────────────────────────
exports.TOOL_DEFINITION_LISTENERS = {
    name: 'DebuggerListeners',
    available_in: ['onprem'],
    description: '[debug] Check debug listener state for a user without waiting: reports whether another IDE already holds a conflicting listener.',
    inputSchema: {
        type: 'object',
        properties: { ...IDENTITY_PROPS },
        required: [],
    },
};
async function handleDebuggerListeners(context, args) {
    const { connection, logger } = context;
    try {
        const id = (0, common_1.resolveDebugIdentity)(args);
        let response;
        try {
            response = await (0, utils_1.makeAdtRequestWithTimeout)(connection, LISTENERS_URL, 'GET', 'default', undefined, {
                debuggingMode: id.debuggingMode,
                requestUser: id.requestUser,
                terminalId: id.terminalId,
                ideId: id.ideId,
                checkConflict: 'true',
            }, { Accept: 'application/xml' });
        }
        catch (err) {
            // ADT returns 409 Conflict when another IDE already holds a listener
            // for this user. That is a normal, informative state — not a failure.
            const status = err?.response?.status ?? err?.status;
            if (status === 409) {
                const body = String(err?.response?.data ?? '').trim();
                return (0, common_1.debugJson)({
                    conflict: true,
                    data: body ? (0, common_1.parseDebugXml)(body) : null,
                    identity: id,
                    hint: 'Another debugger already listens for this user (e.g. Eclipse ADT, or a prior session). Use DebuggerDeleteListener to release it before starting a new debug session.',
                });
            }
            throw err;
        }
        const body = String(response.data ?? '').trim();
        return (0, common_1.debugJson)({
            conflict: body.length > 0,
            data: body ? (0, common_1.parseDebugXml)(body) : null,
            identity: id,
        });
    }
    catch (error) {
        logger?.error('handleDebuggerListeners failed:', error);
        return (0, common_1.debugError)(error);
    }
}
// ─────────────────────────────────────────────────────────────────────────────
// DebuggerDeleteListener — stop listening
// ─────────────────────────────────────────────────────────────────────────────
exports.TOOL_DEFINITION_DELETE_LISTENER = {
    name: 'DebuggerDeleteListener',
    available_in: ['onprem'],
    description: '[debug] Delete the debug listener for a user (stops a pending DebuggerListen wait and releases the debug slot). Always call this when a debug session is finished.',
    inputSchema: {
        type: 'object',
        properties: { ...IDENTITY_PROPS },
        required: [],
    },
};
async function handleDebuggerDeleteListener(context, args) {
    const { connection, logger } = context;
    try {
        const id = (0, common_1.resolveDebugIdentity)(args);
        await (0, utils_1.makeAdtRequestWithTimeout)(connection, LISTENERS_URL, 'DELETE', 'default', undefined, {
            debuggingMode: id.debuggingMode,
            requestUser: id.requestUser,
            terminalId: id.terminalId,
            ideId: id.ideId,
            checkConflict: 'false',
            notifyConflict: 'true',
        }, { Accept: 'application/xml' });
        return (0, common_1.debugJson)({ status: 'deleted', identity: id });
    }
    catch (error) {
        logger?.error('handleDebuggerDeleteListener failed:', error);
        return (0, common_1.debugError)(error);
    }
}
//# sourceMappingURL=handleDebuggerListeners.js.map