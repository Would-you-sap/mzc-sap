/**
 * Types for header validator
 */
import type { AuthType } from '@mzc-sap/mcp-abap-adt-interfaces';
import { AuthMethodPriority, type IValidatedAuthConfig, type IHeaderValidationResult } from '@mzc-sap/mcp-abap-adt-interfaces';
export type { AuthType };
export { AuthMethodPriority };
export type ValidatedAuthConfig = IValidatedAuthConfig;
export type HeaderValidationResult = IHeaderValidationResult;
