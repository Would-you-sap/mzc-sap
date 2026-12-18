/**
 * Interface check operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Check interface syntax
 */
export declare function checkInterface(connection: IAbapConnection, interfaceName: string, version?: string, sourceCode?: string, artifactContentType?: string): Promise<AxiosResponse>;
//# sourceMappingURL=check.d.ts.map