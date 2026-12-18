/**
 * Behavior Implementation module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateBehaviorImplementationParams {
    class_name: string;
    description?: string;
    package_name: string;
    transport_request?: string;
    master_system?: string;
    responsible?: string;
    behavior_definition: string;
}
export interface IBehaviorImplementationConfig {
    className: string;
    description?: string;
    packageName?: string;
    transportRequest?: string;
    behaviorDefinition: string;
    sourceCode?: string;
    /**
     * Custom code for implementations include (local handler class) - used in updateImplementations()
     * If provided, takes precedence over sourceCode and default generated code.
     * Should contain the complete local handler class definition and implementation.
     * Example: "CLASS lhc_ZOK_I_CDS_TEST DEFINITION INHERITING FROM cl_abap_behavior_handler..."
     */
    implementationCode?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IBehaviorImplementationState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map