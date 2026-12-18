/**
 * Program activation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate program
 * Makes program active and usable in SAP system
 */
export declare function activateProgram(connection: IAbapConnection, programName: string): Promise<AxiosResponse>;
//# sourceMappingURL=activation.d.ts.map