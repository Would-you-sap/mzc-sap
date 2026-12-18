import type { ITimeoutConfig } from '@mzc-sap/mcp-abap-adt-interfaces';
export type TimeoutConfig = ITimeoutConfig;
export declare function getTimeoutConfig(): ITimeoutConfig;
export declare function getTimeout(type?: 'default' | 'csrf' | 'long' | number): number;
//# sourceMappingURL=timeouts.d.ts.map