/**
 * Program run operations - execute ABAP executable programs
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Run an ABAP executable program.
 *
 * Endpoint: POST /sap/bc/adt/programs/programrun/{programName}
 */
export declare function runProgram(connection: IAbapConnection, programName: string, _sessionId?: string): Promise<AxiosResponse>;
//# sourceMappingURL=run.d.ts.map