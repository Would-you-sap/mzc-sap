/**
 * @mzc-sap/mcp-abap-adt-logger
 * Logger interface and implementations for MCP ABAP ADT packages
 */
import type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import { LogLevel } from '@mzc-sap/mcp-abap-adt-interfaces';
import { DefaultLogger } from './default-logger';
import { PinoLogger } from './pino-logger';
export type { Logger } from './types';
export { getLogLevel } from './types';
export { LogLevel };
export declare const defaultLogger: ILogger;
export declare const pinoLogger: ILogger;
export { DefaultLogger, PinoLogger };
export type { ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
