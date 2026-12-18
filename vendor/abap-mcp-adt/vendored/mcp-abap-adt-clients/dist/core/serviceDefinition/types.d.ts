/**
 * ServiceDefinition module type definitions
 */
import type { IAdtObjectState, IAdtResponse } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateServiceDefinitionParams {
    service_definition_name: string;
    description?: string;
    package_name: string;
    transport_request?: string;
    source_code?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateServiceDefinitionParams {
    service_definition_name: string;
    source_code: string;
    transport_request?: string;
}
export interface IDeleteServiceDefinitionParams {
    service_definition_name: string;
    transport_request?: string;
}
export interface IServiceDefinitionConfig {
    serviceDefinitionName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    sourceCode?: string;
}
export interface IServiceDefinitionState extends IAdtObjectState {
    readSourceResult?: IAdtResponse;
}
//# sourceMappingURL=types.d.ts.map