/**
 * Structure activation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate the structure after creation
 */
export declare function activateStructure(connection: IAbapConnection, structureName: string): Promise<AxiosResponse>;
//# sourceMappingURL=activation.d.ts.map