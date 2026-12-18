/**
 * Program unlock operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Unlock program
 * Must use same session and lock handle from lock operation
 */
export declare function unlockProgram(connection: IAbapConnection, programName: string, lockHandle: string): Promise<AxiosResponse>;
//# sourceMappingURL=unlock.d.ts.map