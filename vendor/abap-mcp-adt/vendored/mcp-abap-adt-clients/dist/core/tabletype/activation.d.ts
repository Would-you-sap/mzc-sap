/**
 * TableType activation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate the table type after creation
 */
export declare function activateTableType(connection: IAbapConnection, tableTypeName: string): Promise<AxiosResponse>;
//# sourceMappingURL=activation.d.ts.map