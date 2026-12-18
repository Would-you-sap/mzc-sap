/**
 * ServiceDefinition activation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate service definition
 * Makes service definition active and usable in SAP system
 */
export declare function activateServiceDefinition(connection: IAbapConnection, serviceDefinitionName: string): Promise<AxiosResponse>;
//# sourceMappingURL=activation.d.ts.map