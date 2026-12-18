"use strict";
/**
 * AdtRuntimeClientExperimental
 *
 * Experimental runtime APIs that are still in progress and may change.
 * Current scope:
 * - AMDP debugger APIs
 * - AMDP debugger data preview APIs
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdtRuntimeClientExperimental = void 0;
const amdp_1 = require("../runtime/debugger/amdp");
const amdpDataPreview_1 = require("../runtime/debugger/amdpDataPreview");
const AdtRuntimeClient_1 = require("./AdtRuntimeClient");
/**
 * @experimental
 * AMDP runtime APIs are in progress and not finalized yet.
 */
class AdtRuntimeClientExperimental extends AdtRuntimeClient_1.AdtRuntimeClient {
    /**
     * Start AMDP debugger session.
     */
    async startAmdpDebugger(options) {
        return (0, amdp_1.startAmdpDebugger)(this.connection, options);
    }
    /**
     * Resume AMDP debugger session.
     */
    async resumeAmdpDebugger(mainId) {
        return (0, amdp_1.resumeAmdpDebugger)(this.connection, mainId);
    }
    /**
     * Terminate AMDP debugger session.
     */
    async terminateAmdpDebugger(mainId, hardStop) {
        return (0, amdp_1.terminateAmdpDebugger)(this.connection, mainId, hardStop);
    }
    /**
     * Get AMDP debuggee information.
     */
    async getAmdpDebuggee(mainId, debuggeeId) {
        return (0, amdp_1.getAmdpDebuggee)(this.connection, mainId, debuggeeId);
    }
    /**
     * Get AMDP variable value.
     */
    async getAmdpVariable(mainId, debuggeeId, varname, offset, length) {
        return (0, amdp_1.getAmdpVariable)(this.connection, mainId, debuggeeId, varname, offset, length);
    }
    /**
     * Set AMDP variable value.
     */
    async setAmdpVariable(mainId, debuggeeId, varname, setNull) {
        return (0, amdp_1.setAmdpVariable)(this.connection, mainId, debuggeeId, varname, setNull);
    }
    /**
     * Lookup objects/variables in AMDP debugger.
     */
    async lookupAmdp(mainId, debuggeeId, name) {
        return (0, amdp_1.lookupAmdp)(this.connection, mainId, debuggeeId, name);
    }
    /**
     * Step over in AMDP debugger.
     */
    async stepOverAmdp(mainId, debuggeeId) {
        return (0, amdp_1.stepOverAmdp)(this.connection, mainId, debuggeeId);
    }
    /**
     * Continue execution in AMDP debugger.
     */
    async stepContinueAmdp(mainId, debuggeeId) {
        return (0, amdp_1.stepContinueAmdp)(this.connection, mainId, debuggeeId);
    }
    /**
     * Get AMDP breakpoints.
     */
    async getAmdpBreakpoints(mainId) {
        return (0, amdp_1.getAmdpBreakpoints)(this.connection, mainId);
    }
    /**
     * Get AMDP breakpoints for LLang.
     */
    async getAmdpBreakpointsLlang(mainId) {
        return (0, amdp_1.getAmdpBreakpointsLlang)(this.connection, mainId);
    }
    /**
     * Get AMDP breakpoints for table functions.
     */
    async getAmdpBreakpointsTableFunctions(mainId) {
        return (0, amdp_1.getAmdpBreakpointsTableFunctions)(this.connection, mainId);
    }
    /**
     * Get AMDP debugger data preview.
     */
    async getAmdpDataPreview(options) {
        return (0, amdpDataPreview_1.getAmdpDataPreview)(this.connection, options);
    }
    /**
     * Get cell substring from AMDP debugger data preview.
     */
    async getAmdpCellSubstring(options) {
        return (0, amdpDataPreview_1.getAmdpCellSubstring)(this.connection, options);
    }
}
exports.AdtRuntimeClientExperimental = AdtRuntimeClientExperimental;
