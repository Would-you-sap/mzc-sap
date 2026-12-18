/**
 * Unit test module type definitions
 */
import type { IAdtObjectState } from '@mzc-sap/mcp-abap-adt-interfaces';
export interface IClassUnitTestDefinition {
    containerClass: string;
    testClass: string;
}
export interface IClassUnitTestRunOptions {
    title?: string;
    context?: string;
    scope?: {
        ownTests?: boolean;
        foreignTests?: boolean;
        addForeignTestsAsPreview?: boolean;
    };
    riskLevel?: {
        harmless?: boolean;
        dangerous?: boolean;
        critical?: boolean;
    };
    duration?: {
        short?: boolean;
        medium?: boolean;
        long?: boolean;
    };
}
export type ClassUnitTestDefinition = IClassUnitTestDefinition;
export type ClassUnitTestRunOptions = IClassUnitTestRunOptions;
export interface IUnitTestConfig {
    tests?: Array<{
        containerClass: string;
        testClass: string;
    }>;
    options?: {
        title?: string;
        context?: string;
        scope?: {
            ownTests?: boolean;
            foreignTests?: boolean;
            addForeignTestsAsPreview?: boolean;
        };
        riskLevel?: {
            harmless?: boolean;
            dangerous?: boolean;
            critical?: boolean;
        };
        duration?: {
            short?: boolean;
            medium?: boolean;
            long?: boolean;
        };
    };
    runId?: string;
    status?: unknown;
    result?: unknown;
}
export interface IUnitTestState extends IAdtObjectState {
    runId?: string;
    runStatus?: unknown;
    runResult?: unknown;
}
//# sourceMappingURL=types.d.ts.map