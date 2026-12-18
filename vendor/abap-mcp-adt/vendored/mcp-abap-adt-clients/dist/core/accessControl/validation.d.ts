import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Validate access control name
 * Returns raw response from ADT - consumer decides how to interpret it
 */
export declare function validateAccessControlName(connection: IAbapConnection, accessControlName: string, packageName?: string, description?: string): Promise<AxiosResponse>;
//# sourceMappingURL=validation.d.ts.map