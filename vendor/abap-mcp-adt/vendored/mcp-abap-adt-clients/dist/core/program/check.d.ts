/**
 * Program check operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Check program syntax
 */
export declare function checkProgram(connection: IAbapConnection, programName: string, version?: string, sourceCode?: string, artifactContentType?: string): Promise<AxiosResponse>;
//# sourceMappingURL=check.d.ts.map