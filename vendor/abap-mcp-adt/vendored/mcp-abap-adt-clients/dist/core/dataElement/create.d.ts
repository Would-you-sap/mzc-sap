/**
 * DataElement create operations - Low-level functions
 * NOTE: Caller should call connection.setSessionType("stateful") before creating
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { ICreateDataElementParams } from './types';
/**
 * Low-level: Create data element (POST)
 * Does NOT activate - just creates the object
 */
export declare function create(connection: IAbapConnection, args: ICreateDataElementParams): Promise<AxiosResponse>;
//# sourceMappingURL=create.d.ts.map