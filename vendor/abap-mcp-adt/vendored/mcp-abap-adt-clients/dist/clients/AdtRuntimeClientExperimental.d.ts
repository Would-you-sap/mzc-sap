/**
 * AdtRuntimeClientExperimental
 *
 * Experimental runtime APIs that are still in progress and may change.
 * Current scope:
 * - AMDP debugger APIs
 * - AMDP debugger data preview APIs
 */
import type { IAdtResponse as AxiosResponse } from '@mzc-sap/mcp-abap-adt-interfaces';
import { type IStartAmdpDebuggerOptions } from '../runtime/debugger/amdp';
import { type IGetAmdpCellSubstringOptions, type IGetAmdpDataPreviewOptions } from '../runtime/debugger/amdpDataPreview';
import { AdtRuntimeClient } from './AdtRuntimeClient';
export type { IStartAmdpDebuggerOptions, IGetAmdpCellSubstringOptions, IGetAmdpDataPreviewOptions, };
/**
 * @experimental
 * AMDP runtime APIs are in progress and not finalized yet.
 */
export declare class AdtRuntimeClientExperimental extends AdtRuntimeClient {
    /**
     * Start AMDP debugger session.
     */
    startAmdpDebugger(options?: IStartAmdpDebuggerOptions): Promise<AxiosResponse>;
    /**
     * Resume AMDP debugger session.
     */
    resumeAmdpDebugger(mainId: string): Promise<AxiosResponse>;
    /**
     * Terminate AMDP debugger session.
     */
    terminateAmdpDebugger(mainId: string, hardStop?: boolean): Promise<AxiosResponse>;
    /**
     * Get AMDP debuggee information.
     */
    getAmdpDebuggee(mainId: string, debuggeeId: string): Promise<AxiosResponse>;
    /**
     * Get AMDP variable value.
     */
    getAmdpVariable(mainId: string, debuggeeId: string, varname: string, offset?: number, length?: number): Promise<AxiosResponse>;
    /**
     * Set AMDP variable value.
     */
    setAmdpVariable(mainId: string, debuggeeId: string, varname: string, setNull?: boolean): Promise<AxiosResponse>;
    /**
     * Lookup objects/variables in AMDP debugger.
     */
    lookupAmdp(mainId: string, debuggeeId: string, name?: string): Promise<AxiosResponse>;
    /**
     * Step over in AMDP debugger.
     */
    stepOverAmdp(mainId: string, debuggeeId: string): Promise<AxiosResponse>;
    /**
     * Continue execution in AMDP debugger.
     */
    stepContinueAmdp(mainId: string, debuggeeId: string): Promise<AxiosResponse>;
    /**
     * Get AMDP breakpoints.
     */
    getAmdpBreakpoints(mainId: string): Promise<AxiosResponse>;
    /**
     * Get AMDP breakpoints for LLang.
     */
    getAmdpBreakpointsLlang(mainId: string): Promise<AxiosResponse>;
    /**
     * Get AMDP breakpoints for table functions.
     */
    getAmdpBreakpointsTableFunctions(mainId: string): Promise<AxiosResponse>;
    /**
     * Get AMDP debugger data preview.
     */
    getAmdpDataPreview(options?: IGetAmdpDataPreviewOptions): Promise<AxiosResponse>;
    /**
     * Get cell substring from AMDP debugger data preview.
     */
    getAmdpCellSubstring(options?: IGetAmdpCellSubstringOptions): Promise<AxiosResponse>;
}
//# sourceMappingURL=AdtRuntimeClientExperimental.d.ts.map