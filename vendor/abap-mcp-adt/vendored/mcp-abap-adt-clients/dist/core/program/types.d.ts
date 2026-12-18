/**
 * Program module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateProgramParams {
    programName: string;
    description?: string;
    packageName: string;
    transportRequest?: string;
    masterSystem?: string;
    responsible?: string;
    programType?: string;
    application?: string;
    sourceCode?: string;
    activate?: boolean;
}
export interface IUpdateProgramSourceParams {
    programName: string;
    sourceCode: string;
    activate?: boolean;
}
export interface IDeleteProgramParams {
    programName: string;
    transportRequest?: string;
}
export interface IProgramConfig {
    programName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    programType?: string;
    application?: string;
    sourceCode?: string;
    sessionId?: string;
    onLock?: (lockHandle: string) => void;
}
export interface IProgramState extends IAdtObjectState {
    runResult?: unknown;
}
//# sourceMappingURL=types.d.ts.map