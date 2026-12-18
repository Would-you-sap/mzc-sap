/**
 * Table activation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate the table after creation
 */
export declare function activateTable(connection: IAbapConnection, tableName: string): Promise<AxiosResponse>;
//# sourceMappingURL=activation.d.ts.map