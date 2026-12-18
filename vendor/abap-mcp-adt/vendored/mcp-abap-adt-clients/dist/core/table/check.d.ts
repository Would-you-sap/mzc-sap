/**
 * Table check operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Run check run for table
 * Note: This is a table-specific check function. For generic check, use runCheckRun from shared/checkRun
 *
 * @param connection - ABAP connection
 * @param reporter - Check reporter type
 * @param tableName - Table name to check
 * @param sourceCode - Optional DDL source code to validate (for checking unsaved/new code)
 * @param version - Version to check ('active', 'inactive', or 'new'). Default: 'new'
 * @returns Check result with errors/warnings
 */
export declare function runTableCheckRun(connection: IAbapConnection, reporter: 'tableStatusCheck' | 'abapCheckRun', tableName: string, sourceCode?: string, version?: string): Promise<AxiosResponse>;
//# sourceMappingURL=check.d.ts.map