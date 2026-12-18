/**
 * Package module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export type { ICreatePackageParams, IDeletePackageParams, IReadPackageParams, IUpdatePackageParams, } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface IPackageConfig {
    packageName: string;
    superPackage?: string;
    description?: string;
    updatedDescription?: string;
    packageType?: string;
    softwareComponent?: string;
    transportLayer?: string;
    transportRequest?: string;
    applicationComponent?: string;
    responsible?: string;
    masterSystem?: string;
    recordChanges?: boolean;
    onLock?: (lockHandle: string) => void;
}
export interface IPackageState extends IAdtObjectState {
}
//# sourceMappingURL=types.d.ts.map