/**
 * DataElement module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * SAP ADT supports the following type kinds for data elements:
 *  - domain
 *  - predefinedAbapType
 *  - refToPredefinedAbapType
 *  - refToDictionaryType
 *  - refToClifType
 *
 * When type_kind is 'domain', data_type must contain the domain name.
 * For the reference/predefined variants, use type_kind + data_type/length/refs accordingly.
 */
export interface ICreateDataElementParams {
    data_element_name: string;
    description?: string;
    package_name: string;
    transport_request?: string;
    masterSystem?: string;
    responsible?: string;
    type_kind?: 'domain' | 'predefinedAbapType' | 'refToPredefinedAbapType' | 'refToDictionaryType' | 'refToClifType';
    type_name?: string;
    data_type?: string;
    length?: number;
    decimals?: number;
    short_label?: string;
    medium_label?: string;
    long_label?: string;
    heading_label?: string;
    search_help?: string;
    search_help_parameter?: string;
    set_get_parameter?: string;
    default_component_name?: string;
    deactivate_input_history?: boolean;
    change_document?: boolean;
    left_to_right_direction?: boolean;
    deactivate_bidi_filtering?: boolean;
}
export interface IUpdateDataElementParams {
    data_element_name: string;
    description?: string;
    package_name: string;
    transport_request?: string;
    type_kind?: 'domain' | 'predefinedAbapType' | 'refToPredefinedAbapType' | 'refToDictionaryType' | 'refToClifType';
    type_name?: string;
    data_type?: string;
    length?: number;
    decimals?: number;
    short_label?: string;
    medium_label?: string;
    long_label?: string;
    heading_label?: string;
    search_help?: string;
    search_help_parameter?: string;
    set_get_parameter?: string;
    default_component_name?: string;
    deactivate_input_history?: boolean;
    change_document?: boolean;
    left_to_right_direction?: boolean;
    deactivate_bidi_filtering?: boolean;
    activate?: boolean;
}
export interface IDeleteDataElementParams {
    data_element_name: string;
    transport_request?: string;
}
export interface IDataElementConfig {
    dataElementName: string;
    packageName?: string;
    transportRequest?: string;
    description?: string;
    dataType?: string;
    length?: number;
    decimals?: number;
    shortLabel?: string;
    mediumLabel?: string;
    longLabel?: string;
    headingLabel?: string;
    typeKind?: 'domain' | 'predefinedAbapType' | 'refToPredefinedAbapType' | 'refToDictionaryType' | 'refToClifType';
    typeName?: string;
    searchHelp?: string;
    searchHelpParameter?: string;
    setGetParameter?: string;
}
export interface IDataElementState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map