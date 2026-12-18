import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Check access control syntax
 */
export declare function checkAccessControl(connection: IAbapConnection, accessControlName: string, version?: string, sourceCode?: string): Promise<AxiosResponse>;
//# sourceMappingURL=check.d.ts.map