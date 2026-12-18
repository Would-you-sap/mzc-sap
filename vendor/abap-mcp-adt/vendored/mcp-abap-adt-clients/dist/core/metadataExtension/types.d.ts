/**
 * MetadataExtension module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface IMetadataExtensionValidationParams {
    name: string;
    description: string;
    packageName: string;
}
export interface IMetadataExtensionCreateParams {
    name: string;
    description: string;
    packageName: string;
    transportRequest?: string;
    masterLanguage?: string;
    masterSystem?: string;
    responsible?: string;
}
export interface IMetadataExtensionConfig {
    name: string;
    description?: string;
    packageName?: string;
    transportRequest?: string;
    sourceCode?: string;
    masterLanguage?: string;
    masterSystem?: string;
    responsible?: string;
    sessionId?: string;
}
export interface IMetadataExtensionState extends IAdtObjectState {
    sourceCode?: string;
}
//# sourceMappingURL=types.d.ts.map