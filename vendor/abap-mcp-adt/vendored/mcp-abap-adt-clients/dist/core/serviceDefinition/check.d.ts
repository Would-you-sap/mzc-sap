/**
 * ServiceDefinition check operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Check service definition syntax
 */
export declare function checkServiceDefinition(connection: IAbapConnection, serviceDefinitionName: string, version?: string, sourceCode?: string): Promise<AxiosResponse>;
//# sourceMappingURL=check.d.ts.map