/**
 * Class module type definitions
 */
import type { IAdtResponse as AxiosResponse, IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface ICreateClassParams {
    class_name: string;
    description?: string;
    package_name: string;
    transport_request?: string;
    master_system?: string;
    responsible?: string;
    superclass?: string;
    final?: boolean;
    abstract?: boolean;
    create_protected?: boolean;
    template_xml?: string;
}
export interface IDeleteClassParams {
    class_name: string;
    transport_request?: string;
}
export interface IClassConfig {
    className: string;
    description?: string;
    packageName?: string;
    transportRequest?: string;
    sourceCode?: string;
    testClassCode?: string;
    testClassName?: string;
    localTypesCode?: string;
    definitionsCode?: string;
    macrosCode?: string;
    superclass?: string;
    final?: boolean;
    abstract?: boolean;
    createProtected?: boolean;
    masterSystem?: string;
    responsible?: string;
    classTemplate?: string;
}
export interface IClassState extends IAdtObjectState {
    testClassCode?: string;
    testActivateResult?: AxiosResponse;
    testLockHandle?: string;
    testClassesResult?: AxiosResponse;
}
//# sourceMappingURL=types.d.ts.map