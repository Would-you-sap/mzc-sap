/**
 * ABAP Unit test run operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IClassUnitTestDefinition, IClassUnitTestRunOptions } from './types';
/**
 * Start ABAP Unit test run for specific test classes
 * Uses aunit:tests format (for regular class unit tests)
 */
export declare function startClassUnitTestRun(connection: IAbapConnection, tests: IClassUnitTestDefinition[], options?: IClassUnitTestRunOptions): Promise<AxiosResponse>;
/**
 * Start ABAP Unit test run by object (for CDS unit tests)
 * Uses osl:objectSet instead of aunit:tests
 */
export declare function startClassUnitTestRunByObject(connection: IAbapConnection, className: string, options?: IClassUnitTestRunOptions): Promise<AxiosResponse>;
export declare function getClassUnitTestStatus(connection: IAbapConnection, runId: string, withLongPolling?: boolean): Promise<AxiosResponse>;
export declare function getClassUnitTestResult(connection: IAbapConnection, runId: string, options?: {
    withNavigationUris?: boolean;
    format?: 'abapunit' | 'junit';
}): Promise<AxiosResponse>;
//# sourceMappingURL=run.d.ts.map