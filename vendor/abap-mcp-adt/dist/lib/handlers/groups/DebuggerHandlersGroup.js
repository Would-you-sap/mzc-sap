"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DebuggerHandlersGroup = void 0;
const handleDebuggerBreakpoints_1 = require("../../../handlers/debugger/high/handleDebuggerBreakpoints");
const handleDebuggerListeners_1 = require("../../../handlers/debugger/high/handleDebuggerListeners");
const handleDebuggerSession_1 = require("../../../handlers/debugger/high/handleDebuggerSession");
const BaseHandlerGroup_js_1 = require("../base/BaseHandlerGroup.js");
/**
 * Handler group for the ADT interactive debugger tool family.
 *
 * Workflow: DebuggerSetBreakpoints -> DebuggerListen (long-poll) -> user runs
 * the program -> DebuggerAttach -> DebuggerStack / DebuggerVariables /
 * DebuggerChildVariables / DebuggerStep loop -> cleanup with
 * DebuggerDeleteBreakpoints + DebuggerDeleteListener.
 *
 * Exposed with the high-level exposition (development activity). DEV-tier
 * only in practice: these tools manipulate live debug sessions.
 */
class DebuggerHandlersGroup extends BaseHandlerGroup_js_1.BaseHandlerGroup {
    groupName = 'DebuggerHandlers';
    getHandlers() {
        return [
            {
                toolDefinition: handleDebuggerBreakpoints_1.TOOL_DEFINITION_SET_BREAKPOINTS,
                handler: (args) => (0, handleDebuggerBreakpoints_1.handleDebuggerSetBreakpoints)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerBreakpoints_1.TOOL_DEFINITION_DELETE_BREAKPOINTS,
                handler: (args) => (0, handleDebuggerBreakpoints_1.handleDebuggerDeleteBreakpoints)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerListeners_1.TOOL_DEFINITION_LISTEN,
                handler: (args) => (0, handleDebuggerListeners_1.handleDebuggerListen)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerListeners_1.TOOL_DEFINITION_LISTENERS,
                handler: (args) => (0, handleDebuggerListeners_1.handleDebuggerListeners)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerListeners_1.TOOL_DEFINITION_DELETE_LISTENER,
                handler: (args) => (0, handleDebuggerListeners_1.handleDebuggerDeleteListener)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerSession_1.TOOL_DEFINITION_ATTACH,
                handler: (args) => (0, handleDebuggerSession_1.handleDebuggerAttach)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerSession_1.TOOL_DEFINITION_STACK,
                handler: (args) => (0, handleDebuggerSession_1.handleDebuggerStack)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerSession_1.TOOL_DEFINITION_VARIABLES,
                handler: (args) => (0, handleDebuggerSession_1.handleDebuggerVariables)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerSession_1.TOOL_DEFINITION_CHILD_VARIABLES,
                handler: (args) => (0, handleDebuggerSession_1.handleDebuggerChildVariables)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerSession_1.TOOL_DEFINITION_STEP,
                handler: (args) => (0, handleDebuggerSession_1.handleDebuggerStep)(this.context, args),
            },
            {
                toolDefinition: handleDebuggerSession_1.TOOL_DEFINITION_SET_VARIABLE,
                handler: (args) => (0, handleDebuggerSession_1.handleDebuggerSetVariableValue)(this.context, args),
            },
        ];
    }
}
exports.DebuggerHandlersGroup = DebuggerHandlersGroup;
//# sourceMappingURL=DebuggerHandlersGroup.js.map