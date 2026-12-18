/**
 * Domain module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface IFixedValue {
    low: string;
    text: string;
}
export interface ICreateDomainParams {
    domain_name: string;
    description?: string;
    package_name: string;
    transport_request?: string;
    masterSystem?: string;
    responsible?: string;
    datatype?: string;
    length?: number;
    decimals?: number;
    conversion_exit?: string;
    lowercase?: boolean;
    sign_exists?: boolean;
    value_table?: string;
    activate?: boolean;
    fixed_values?: IFixedValue[];
}
export interface IUpdateDomainParams {
    domain_name: string;
    description?: string;
    package_name: string;
    transport_request?: string;
    masterSystem?: string;
    responsible?: string;
    datatype?: string;
    length?: number;
    decimals?: number;
    conversion_exit?: string;
    lowercase?: boolean;
    sign_exists?: boolean;
    value_table?: string;
    activate?: boolean;
    fixed_values?: IFixedValue[];
}
export interface IDeleteDomainParams {
    domain_name: string;
    transport_request?: string;
}
export interface IDomainConfig {
    domainName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    datatype?: string;
    length?: number;
    decimals?: number;
    conversion_exit?: string;
    lowercase?: boolean;
    sign_exists?: boolean;
    value_table?: string;
    fixed_values?: IFixedValue[];
}
export interface IDomainState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map