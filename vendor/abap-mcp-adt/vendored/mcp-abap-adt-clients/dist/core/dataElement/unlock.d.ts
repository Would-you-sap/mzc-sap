/**
 * DataElement unlock operations
 * NOTE: Caller should call connection.setSessionType("stateless") after unlocking
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Unlock data element
 * Must use same session and lock handle from lock operation
 */
export declare function unlockDataElement(connection: IAbapConnection, dataElementName: string, lockHandle: string): Promise<AxiosResponse>;
//# sourceMappingURL=unlock.d.ts.map