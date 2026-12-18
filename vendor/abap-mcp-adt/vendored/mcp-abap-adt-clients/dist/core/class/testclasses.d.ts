/**
 * Class test include operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Upload ABAP Unit test classes for an existing class (low-level function).
 * Requires the class to be locked (lock handle) before calling.
 */
export declare function updateClassTestInclude(connection: IAbapConnection, className: string, testClassSource: string, lockHandle: string, transportRequest?: string, sourceContentType?: string): Promise<AxiosResponse>;
export declare function lockClassTestClasses(connection: IAbapConnection, className: string): Promise<string>;
export declare function unlockClassTestClasses(connection: IAbapConnection, className: string, lockHandle: string): Promise<AxiosResponse>;
export declare function activateClassTestClasses(connection: IAbapConnection, className: string, testClassName: string): Promise<AxiosResponse>;
//# sourceMappingURL=testclasses.d.ts.map