/**
 * TableType create operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ICreateTableTypeParams } from './types';
/**
 * Create empty ABAP table type (XML-based entity like Domain/DataElement)
 * Low-level function: creates empty table type via POST endpoint
 * rowType should be added via update() method
 */
export declare function createTableType(connection: IAbapConnection, params: ICreateTableTypeParams): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map