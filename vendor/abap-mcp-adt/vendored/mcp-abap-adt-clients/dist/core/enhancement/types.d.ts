/**
 * Enhancement module type definitions
 *
 * Supports multiple enhancement types:
 * - enhoxh: Enhancement Implementation (ENHO)
 * - enhoxhb: BAdI Implementation
 * - enhoxhh: Source Code Plugin (has source code)
 * - enhsxs: Enhancement Spot (ENHS)
 * - enhsxsb: BAdI Enhancement Spot
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Enhancement type codes used in ADT URLs
 */
export type EnhancementType = 'enhoxh' | 'enhoxhb' | 'enhoxhh' | 'enhsxs' | 'enhsxsb';
/**
 * Enhancement object type codes for ADT
 */
export declare const ENHANCEMENT_TYPE_CODES: Record<EnhancementType, string>;
/**
 * Low-level function parameters (snake_case)
 */
export interface ICreateEnhancementParams {
    enhancement_name: string;
    enhancement_type: EnhancementType;
    description?: string;
    package_name: string;
    transport_request?: string;
    enhancement_spot?: string;
    badi_definition?: string;
    source_code?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IUpdateEnhancementParams {
    enhancement_name: string;
    enhancement_type: EnhancementType;
    source_code: string;
    lock_handle: string;
    transport_request?: string;
}
export interface IDeleteEnhancementParams {
    enhancement_name: string;
    enhancement_type: EnhancementType;
    transport_request?: string;
}
export interface ICheckEnhancementParams {
    enhancement_name: string;
    enhancement_type: EnhancementType;
    version?: 'active' | 'inactive';
    source_code?: string;
}
export interface IValidateEnhancementParams {
    enhancement_name: string;
    enhancement_type: EnhancementType;
    package_name?: string;
    description?: string;
}
/**
 * AdtEnhancement configuration (camelCase)
 * Used by high-level IAdtObject implementation
 */
export interface IEnhancementConfig {
    enhancementName: string;
    enhancementType: EnhancementType;
    description?: string;
    packageName?: string;
    transportRequest?: string;
    sourceCode?: string;
    enhancementSpot?: string;
    badiDefinition?: string;
}
/**
 * AdtEnhancement state
 * Extends base IAdtObjectState with enhancement-specific fields
 */
export interface IEnhancementState extends IAdtObjectState {
    enhancementType?: EnhancementType;
    sourceCode?: string;
}
/**
 * Enhancement metadata structure from ADT response
 */
export interface IEnhancementMetadata {
    name: string;
    type: EnhancementType;
    description?: string;
    packageName?: string;
    responsible?: string;
    masterSystem?: string;
    version?: string;
    enhancementSpot?: string;
    badiDefinition?: string;
}
/**
 * Get ADT base URL for enhancement type
 */
export declare function getEnhancementBaseUrl(type: EnhancementType): string;
/**
 * Get ADT object URI for specific enhancement
 */
export declare function getEnhancementUri(type: EnhancementType, name: string): string;
/**
 * Check if enhancement type supports source code operations
 */
export declare function supportsSourceCode(type: EnhancementType): boolean;
/**
 * Check if enhancement type is an implementation (requires enhancement spot)
 */
export declare function isImplementationType(type: EnhancementType): boolean;
/**
 * Check if enhancement type is a spot/definition
 */
export declare function isSpotType(type: EnhancementType): boolean;
//# sourceMappingURL=types.d.ts.map