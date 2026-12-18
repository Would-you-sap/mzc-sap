/**
 * Structure delete operations - Low-level functions
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface DeleteStructureParams {
    structure_name: string;
    transport_request?: string;
}
/**
 * Low-level: Check if structure can be deleted
 */
export declare function checkDeletion(connection: IAbapConnection, params: DeleteStructureParams): Promise<AxiosResponse>;
/**
 * Low-level: Delete structure
 * Note: Structures should NOT have empty transportNumber tag
 */
export declare function deleteStructure(connection: IAbapConnection, params: DeleteStructureParams): Promise<AxiosResponse>;
//# sourceMappingURL=delete.d.ts.map