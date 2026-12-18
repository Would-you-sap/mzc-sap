/**
 * Core read operations - private implementations
 * All read-only methods are implemented here once and reused by clients
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Get base URL from connection
 */
/**
 * Get ABAP program source code
 */
export declare function getProgram(connection: IAbapConnection, programName: string): Promise<AxiosResponse>;
/**
 * Get ABAP class source code
 */
export declare function getClass(connection: IAbapConnection, className: string): Promise<AxiosResponse>;
/**
 * Get ABAP table structure
 */
export declare function getTable(connection: IAbapConnection, tableName: string): Promise<AxiosResponse>;
/**
 * Get ABAP structure
 */
export declare function getStructure(connection: IAbapConnection, structureName: string): Promise<AxiosResponse>;
/**
 * Get ABAP domain
 */
export declare function getDomain(connection: IAbapConnection, domainName: string): Promise<AxiosResponse>;
/**
 * Get ABAP data element
 */
export declare function getDataElement(connection: IAbapConnection, dataElementName: string): Promise<AxiosResponse>;
/**
 * Get ABAP interface
 */
export declare function getInterface(connection: IAbapConnection, interfaceName: string): Promise<AxiosResponse>;
/**
 * Get ABAP function group
 */
export declare function getFunctionGroup(connection: IAbapConnection, functionGroupName: string): Promise<AxiosResponse>;
/**
 * Get ABAP function module
 */
export declare function getFunction(connection: IAbapConnection, functionName: string, functionGroup: string): Promise<AxiosResponse>;
/**
 * Get ABAP package
 */
export declare function getPackage(connection: IAbapConnection, packageName: string): Promise<AxiosResponse>;
/**
 * Get ABAP view (CDS or Classic)
 */
export declare function getView(connection: IAbapConnection, viewName: string): Promise<AxiosResponse>;
/**
 * Fetches node structure from SAP ADT repository
 */
export declare function fetchNodeStructure(connection: IAbapConnection, parentName: string, parentTechName: string, parentType: string, nodeKey: string, withShortDescriptions?: boolean): Promise<AxiosResponse>;
/**
 * Get system information from SAP ADT (for cloud systems)
 * Returns systemID and userName if available
 */
export declare function getSystemInformation(connection: IAbapConnection): Promise<{
    systemID?: string;
    userName?: string;
} | null>;
//# sourceMappingURL=readOperations.d.ts.map