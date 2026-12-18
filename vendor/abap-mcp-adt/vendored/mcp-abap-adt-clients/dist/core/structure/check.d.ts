/**
 * Structure check operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
/**
 * Check structure syntax
 * Note: For DDIC objects like structures, check may not be fully supported in all SAP systems.
 * If check fails with "inactive version does not exist" or "importing from database" error, it's often safe to skip.
 */
export declare function checkStructure(connection: IAbapConnection, structureName: string, version?: string, sourceCode?: string, logger?: ILogger): Promise<AxiosResponse>;
//# sourceMappingURL=check.d.ts.map