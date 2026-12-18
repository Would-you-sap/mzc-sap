/**
 * Interface activation operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Activate interface
 * Makes interface active and usable in SAP system
 */
export declare function activateInterface(connection: IAbapConnection, interfaceName: string): Promise<AxiosResponse>;
//# sourceMappingURL=activation.d.ts.map