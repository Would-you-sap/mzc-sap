/**
 * DataElement activation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate data element
 * Makes data element active and usable in SAP system
 */
export declare function activateDataElement(connection: IAbapConnection, dataElementName: string): Promise<AxiosResponse>;
//# sourceMappingURL=activation.d.ts.map