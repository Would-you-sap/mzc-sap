/**
 * Program operations - exports
 */
import type { IAdtObject } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IProgramConfig, IProgramState } from './types';
export { AdtProgram } from './AdtProgram';
export { runProgram } from './run';
export * from './types';
export type AdtProgramType = IAdtObject<IProgramConfig, IProgramState>;
//# sourceMappingURL=index.d.ts.map