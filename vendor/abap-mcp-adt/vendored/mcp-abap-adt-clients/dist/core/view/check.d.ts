/**
 * View check operations
 */
import type { IAdtResponse as AxiosResponse, IAbapConnection, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
export declare function checkView(connection: IAbapConnection, viewName: string, version?: string, sourceCode?: string, logger?: ILogger): Promise<AxiosResponse>;
//# sourceMappingURL=check.d.ts.map